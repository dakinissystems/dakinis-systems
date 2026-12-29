"""Agente de Dakinis Studio dentro de un sandbox remoto.

Multiplexa procesos (con o sin PTY) sobre un único canal stdin/stdout, una línea JSON por mensaje.
  -> {op: spawn, proc, cmd, tty?, env?, cwd?, cols?, rows?} | {op: input, proc, d} | {op: eof, proc}
     {op: resize, proc, cols, rows} | {op: kill, proc} | {op: ping}
  <- {ev: ready} | {ev: started, proc} | {ev: out, proc, s: 1|2, d} | {ev: exit, proc, code}
     {ev: error, proc, message} | {ev: pong}
`d` va en base64. Si el canal se cierra o el API deja de enviar mensajes, el agente mata todos los
procesos y termina: un shell huérfano impediría que el sandbox se durmiera y seguiría facturando.
Solo usa la biblioteca estándar.
"""
import base64, fcntl, json, os, pty, queue, signal, struct, subprocess, sys, termios, threading, time

IDLE = float(os.environ.pop("STUDIO_AGENT_IDLE", "60"))
CHUNK = 32 * 1024
MAX_PENDING = 256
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


def handle(m):
    op = m["op"]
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
