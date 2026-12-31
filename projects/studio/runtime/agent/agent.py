"""Agente de Dakinis Studio dentro de un sandbox remoto.

Multiplexa procesos (con o sin PTY) sobre un único canal stdin/stdout, una línea JSON por mensaje.
  -> {op: spawn, proc, cmd, tty?, env?, cwd?, cols?, rows?} | {op: input, proc, d} | {op: eof, proc}
     {op: resize, proc, cols, rows} | {op: kill, proc} | {op: ping} | {op: fs, id, do, ...}
  <- {ev: ready} | {ev: started, proc} | {ev: out, proc, s: 1|2, d} | {ev: exit, proc, code}
     {ev: ack, proc} por cada `input` entregado al proceso
     {ev: error, proc, message} | {ev: pong} | {ev: fs, id, result} | {ev: fs, id, error, message}
`d` va en base64. Si el canal se cierra o el API deja de enviar mensajes, el agente mata todos los
procesos y termina: un shell huérfano impediría que el sandbox se durmiera y seguiría facturando.
Solo usa la biblioteca estándar.
"""
import base64, errno, fcntl, hashlib, json, os, pty, queue, secrets, shutil, signal, stat, struct
import subprocess, termios, threading, time

IDLE = float(os.environ.pop("STUDIO_AGENT_IDLE", "60"))
CHUNK = 32 * 1024
MAX_PENDING = 256
ROOT = os.environ.pop("STUDIO_AGENT_ROOT", "/workspace")
MAX_FILE = 2 * 1024 * 1024
MAX_NODES = 5000
# Aparecen en el árbol, pero solo se listan si se piden de forma expresa.
LAZY = {"node_modules", ".venv", "venv", "__pycache__", "target", "dist", "build", ".next"}
procs = {}
procs_lock = threading.Lock()
out_lock = threading.Lock()
last_seen = time.monotonic()
# Los hijos no heredan el canal del agente ni los identificadores de la plataforma.
CHANNEL_IN, CHANNEL_OUT = os.dup(0), os.dup(1)
BASE_ENV = {k: v for k, v in os.environ.items() if not k.startswith("RAILWAY_")}


def send(**message):
    data = memoryview(json.dumps(message, separators=(",", ":")).encode() + b"\n")
    with out_lock:
        while data:
            data = data[os.write(CHANNEL_OUT, data):]


def signal_session(sid, sig):
    """Señala a todo proceso de la sesión, también los que el shell dejó en segundo plano."""
    alive = False
    for pid in filter(str.isdigit, os.listdir("/proc")):
        try:
            with open(f"/proc/{pid}/stat") as f:
                fields = f.read().rpartition(")")[2].split()
            if int(fields[3]) == sid and fields[0] != "Z":
                alive = True
                os.kill(int(pid), sig)
        except (OSError, ValueError):
            pass
    return alive


def kill_sessions(sids):
    for sig in (signal.SIGHUP, signal.SIGTERM):
        for sid in sids:
            signal_session(sid, sig)
    deadline = time.monotonic() + 1
    while time.monotonic() < deadline and any([signal_session(s, 0) for s in sids]):
        time.sleep(0.05)
    for sid in sids:
        signal_session(sid, signal.SIGKILL)


class Proc:
    def __init__(self, m):
        self.id = m["proc"]
        self.tty = bool(m.get("tty"))
        self.pending = queue.Queue(MAX_PENDING)
        env = {**BASE_ENV, **(m.get("env") or {})}
        options = {"cwd": m.get("cwd"), "env": env, "start_new_session": True}
        if self.tty:
            self.master, slave = pty.openpty()
            try:
                self.resize(m.get("cols", 80), m.get("rows", 24))
                self.child = subprocess.Popen(
                    m["cmd"], stdin=slave, stdout=slave, stderr=slave,
                    preexec_fn=lambda: fcntl.ioctl(0, termios.TIOCSCTTY, 0), **options)
            except BaseException:
                os.close(self.master)
                raise
            finally:
                os.close(slave)
            self.stdin, outputs = os.dup(self.master), [(1, self.master)]
        else:
            pipe = subprocess.PIPE
            self.child = subprocess.Popen(m["cmd"], stdin=pipe, stdout=pipe, stderr=pipe, bufsize=0, **options)
            self.stdin = os.dup(self.child.stdin.fileno())
            self.child.stdin.close()
            outputs = [(1, self.child.stdout.fileno()), (2, self.child.stderr.fileno())]
        self.outputs = outputs

    def start(self):
        readers = [threading.Thread(target=self.read, args=o, daemon=True) for o in self.outputs]
        for t in readers:
            t.start()
        threading.Thread(target=self.write, daemon=True).start()
        threading.Thread(target=self.wait, args=(readers,), daemon=True).start()

    def read(self, stream, fd):
        while True:
            try:
                data = os.read(fd, CHUNK)
            except OSError:  # EIO: se cerró el último extremo del PTY
                return
            if not data:
                return
            send(ev="out", proc=self.id, s=stream, d=base64.b64encode(data).decode())

    def write(self):
        # Hilo propio: un proceso que no lee su entrada no debe bloquear al resto.
        while (data := self.pending.get()) is not None:
            try:
                view = memoryview(data)
                while view:
                    view = view[os.write(self.stdin, view):]
                send(ev="ack", proc=self.id)
            except OSError:
                break
        os.close(self.stdin)

    def wait(self, readers):
        code = self.child.wait()
        # Un nieto en segundo plano puede retener la salida: no se espera por él indefinidamente.
        deadline = time.monotonic() + 1
        for t in readers:
            t.join(max(0, deadline - time.monotonic()))
        kill_sessions([self.child.pid])
        for t in readers:
            t.join(5)
        with procs_lock:
            procs.pop(self.id, None)
        self.close_input()
        if self.tty:
            os.close(self.master)
        send(ev="exit", proc=self.id, code=code)

    def close_input(self):
        try:
            self.pending.put_nowait(None)
        except queue.Full:
            pass

    def resize(self, cols, rows):
        fcntl.ioctl(self.master, termios.TIOCSWINSZ, struct.pack("HHHH", int(rows), int(cols), 0, 0))


class Refused(Exception):
    def __init__(self, code, message=""):
        super().__init__(message)
        self.code = code


OUTSIDE = "la ruta atraviesa un enlace simbólico"


class Folder:
    """Carpeta abierta componente a componente sin seguir enlaces simbólicos."""

    def __init__(self, parts, create=False):
        self.fd = os.open(ROOT, os.O_RDONLY | os.O_DIRECTORY)
        try:
            for part in parts:
                self.enter(part, create)
        except BaseException:
            os.close(self.fd)
            raise

    def enter(self, part, create):
        flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW
        try:
            child = os.open(part, flags, dir_fd=self.fd)
        except FileNotFoundError:
            if not create:
                raise
            os.mkdir(part, dir_fd=self.fd)
            child = os.open(part, flags, dir_fd=self.fd)
        except OSError as err:
            if err.errno not in (errno.ELOOP, errno.ENOTDIR):
                raise
            if stat.S_ISLNK(os.lstat(part, dir_fd=self.fd).st_mode):
                raise Refused("invalid_path", OUTSIDE) from None
            raise Refused("not_a_directory", part) from None
        os.close(self.fd)
        self.fd = child

    def __enter__(self):
        return self.fd

    def __exit__(self, *_):
        os.close(self.fd)

    @staticmethod
    def lstat(name, fd):
        try:
            return os.lstat(name, dir_fd=fd)
        except FileNotFoundError:
            return None


def read_file(parts):
    try:
        with Folder(parts[:-1]) as fd:
            # O_NONBLOCK: abrir una FIFO no debe bloquear el agente.
            file = os.open(parts[-1], os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
    except FileNotFoundError:
        return None
    except OSError as err:
        if err.errno == errno.ELOOP:
            raise Refused("invalid_path", OUTSIDE) from None
        raise
    info = os.fstat(file)
    if not stat.S_ISREG(info.st_mode):
        os.close(file)
        raise Refused("not_a_file", "/".join(parts))
    with os.fdopen(file, "rb") as f:
        data = f.read(MAX_FILE + 1) if info.st_size <= MAX_FILE else b""
        if info.st_size > MAX_FILE or len(data) > MAX_FILE:
            raise Refused("file_too_large", f"{'/'.join(parts)} supera 2 MB")
        return data


def fs_read(m):
    data = read_file(m["path"])
    return None if data is None else base64.b64encode(data).decode()


def fs_write(m):
    """Escribe el lote solo si ningún archivo cambió desde que el API lo leyó (`expect`)."""
    changed = []
    for w in m["writes"]:
        data = read_file(w["path"])
        if (None if data is None else hashlib.sha1(data).hexdigest()) != w["expect"]:
            changed.append("/".join(w["path"]))
    if changed:
        return changed
    for w in m["writes"]:
        name = w["path"][-1]
        with Folder(w["path"][:-1], create=True) as fd:
            prev = Folder.lstat(name, fd)
            tmp = f".studio-{secrets.token_hex(6)}.tmp"
            file = os.open(tmp, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o644, dir_fd=fd)
            try:
                with os.fdopen(file, "wb") as f:
                    f.write(base64.b64decode(w["d"]))
                    if prev:
                        os.fchmod(f.fileno(), prev.st_mode & 0o777)
                os.rename(tmp, name, src_dir_fd=fd, dst_dir_fd=fd)
            except BaseException:
                os.unlink(tmp, dir_fd=fd)
                raise
    return []


def fs_type(m):
    try:
        with Folder(m["path"][:-1]) as fd:
            info = Folder.lstat(m["path"][-1], fd)
    except FileNotFoundError:
        return None
    if info is None:
        return None
    return "file" if stat.S_ISREG(info.st_mode) else "folder" if stat.S_ISDIR(info.st_mode) else "other"


def fs_mkdir(m):
    with Folder(m["path"], create=True):
        pass


def fs_remove(m):
    name = m["path"][-1]
    with Folder(m["path"][:-1]) as fd:
        if stat.S_ISDIR(os.lstat(name, dir_fd=fd).st_mode):
            shutil.rmtree(name, dir_fd=fd)
        else:
            os.unlink(name, dir_fd=fd)


def fs_move(m):
    with Folder(m["path"][:-1]) as src, Folder(m["to"][:-1], create=True) as dst:
        os.rename(m["path"][-1], m["to"][-1], src_dir_fd=src, dst_dir_fd=dst)


def fs_tree(m):
    """Nodos [nombre] (archivo), [nombre, null] (sin listar) o [nombre, [hijos]]."""
    count = 0
    truncated = False

    def walk(parts):
        nonlocal count, truncated
        nodes = []
        with Folder(parts) as fd, os.scandir(fd) as entries:
            found = [(e.name, e.is_dir(follow_symlinks=False), e.is_file(follow_symlinks=False)) for e in entries]
        for name, is_dir, is_file in sorted(found, key=lambda e: (not e[1], e[0])):
            if name == ".git" or not (is_dir or is_file) or (name.startswith(".studio-") and name.endswith(".tmp")):
                continue
            count += 1
            if count > MAX_NODES:
                truncated = True
                break
            if is_file:
                nodes.append([name])
            elif name in LAZY or len(parts) > 30:
                nodes.append([name, None])
            else:
                try:
                    nodes.append([name, walk([*parts, name])])
                except (OSError, Refused):  # cambió o no se puede leer: no invalida el resto
                    nodes.append([name, []])
        return nodes

    return {"nodes": walk(m["path"]), "truncated": truncated}


FS = {"read": fs_read, "write": fs_write, "type": fs_type, "mkdir": fs_mkdir,
      "remove": fs_remove, "move": fs_move, "tree": fs_tree}
fs_queue = queue.Queue()


def fs_worker():
    while True:
        m = fs_queue.get()
        try:
            send(ev="fs", id=m["id"], result=FS[m["do"]](m))
        except Refused as err:
            send(ev="fs", id=m["id"], error=err.code, message=str(err))
        except FileNotFoundError:
            send(ev="fs", id=m["id"], error="not_found")
        except Exception as err:
            send(ev="fs", id=m["id"], error="failed", message=f"{type(err).__name__}: {err}")


def handle(m):
    op = m["op"]
    if op == "fs":
        return fs_queue.put(m)
    if op == "ping":
        return send(ev="pong")
    if op == "spawn":
        with procs_lock:
            if m["proc"] in procs:
                raise ValueError("proc repetido")
            proc = procs[m["proc"]] = Proc(m)
        send(ev="started", proc=proc.id)
        return proc.start()
    with procs_lock:
        proc = procs.get(m["proc"])
    if proc is None:
        return  # terminó mientras el mensaje viajaba
    if op == "input":
        try:
            proc.pending.put_nowait(base64.b64decode(m["d"]))
        except queue.Full:
            raise ValueError("el proceso no lee su entrada") from None
    elif op == "eof":
        proc.pending.put_nowait(b"\x04" if proc.tty else None)
    elif op == "resize" and proc.tty:
        proc.resize(m["cols"], m["rows"])
    elif op == "kill":
        threading.Thread(target=kill_sessions, args=([proc.child.pid],), daemon=True).start()


def shutdown():
    with procs_lock:  # no se libera: nadie debe crear procesos a partir de aquí
        kill_sessions([p.child.pid for p in procs.values()])
        os._exit(0)


def watchdog():
    while True:
        time.sleep(min(IDLE / 4, 5))
        if time.monotonic() - last_seen > IDLE:
            shutdown()


def main():
    global last_seen
    null = os.open(os.devnull, os.O_RDWR)
    os.dup2(null, 0)
    os.dup2(null, 1)
    for sig in (signal.SIGTERM, signal.SIGHUP):
        signal.signal(sig, lambda *_: threading.Thread(target=shutdown).start())
    threading.Thread(target=watchdog, daemon=True).start()
    threading.Thread(target=fs_worker, daemon=True).start()
    send(ev="ready")
    with os.fdopen(CHANNEL_IN, "rb") as channel:
        for line in channel:
            last_seen = time.monotonic()
            m = None
            try:
                m = json.loads(line)
                handle(m)
            except Exception as err:  # un mensaje defectuoso no debe tirar el resto de procesos
                send(ev="error", proc=m.get("proc") if isinstance(m, dict) else None, message=str(err))
    shutdown()


main()
