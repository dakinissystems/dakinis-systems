# Dónde ejecutar los workspaces

Fecha: 2026-12-29. Precios consultados ese día, sin impuestos; confirmar antes de contratar.

## Recomendación

**Usar Railway Sandboxes.** La prueba del 2026-12-29 salió bien (resultados más abajo). Cada workspace sería una VM
aislada, en el proveedor que Dakinis ya usa. Elimina tres de los riesgos altos: socket de Docker, kernel compartido
y acceso a la red interna. A cambio, hay que sustituir la capa de Docker del API.

**Plan B: Fly Machines**, si el límite de sandboxes o la espera al despertar resultan inaceptables.

**Un servidor propio con Docker y gVisor** aprovecha el código actual casi sin cambios, pero deja a Dakinis a cargo
del firewall, las cuotas, los parches y las copias. Solo lo elegiría para un piloto cerrado.

## Comparación

| | Railway Sandboxes | Fly Machines | Servidor + Docker + gVisor |
|---|---|---|---|
| Aislamiento | VM por workspace | VM por workspace | Kernel de usuario, host compartido |
| Red interna | Aislada por defecto | Hay que configurarla | Firewall propio |
| Inactividad | Duerme, conserva el disco y no factura | Parada: solo se paga almacenamiento | El servidor se paga siempre |
| Persistencia | Disco del sandbox; se borra si vence su plazo de destrucción | Volumen propio | Disco del servidor |
| Límite | 50 por entorno en Hobby, 100 en Pro | No comprobado | Memoria del servidor |
| Cambios en Studio | Altos: runtime y archivos | Altos: runtime y archivos | Bajos |
| Precio | Por uso: 20 USD/GB-mes de RAM y 40 USD/vCPU-mes | 13,39 USD/mes (2 vCPU compartidas, 2 GB) encendida; 0,15 USD/GB-mes de disco | Hetzner subió precios en junio de 2026; no pude confirmar los actuales |

**Ejemplo en Railway** (estimación propia): 1 GB de RAM y 0,2 vCPU de media durante 80 h al mes son unos 3,1 USD por
usuario. Encendido todo el mes serían unos 28 USD, así que el reposo automático es imprescindible.

Un servicio normal de Railway no sirve: no ofrece acceso al socket de Docker.

## Resultados de la prueba en Railway

Un sandbox de 2 vCPU y 2 GB y otro con el tamaño por defecto, en un proyecto temporal ya eliminado. Medido desde el PC
de desarrollo con el CLI 5.76.0 y SSH. Son pocas muestras: sirven como orden de magnitud.

| Pregunta | Resultado |
|---|---|
| Terminal | PTY real por SSH y también por `exec` con un PTY creado dentro. Ctrl-C funciona y `stty` cambia el tamaño |
| Latencia por tecla | Mediana de 54 ms por `exec` y 70 ms por SSH |
| Abrir un canal nuevo | Alrededor de 1 s; hay que mantener uno abierto por sesión |
| Crear un sandbox | 3,3 s |
| Dormir | A los 133 s, con el reposo fijado en 2 minutos |
| Despertar | 5,1 s hasta la salida del primer comando. Archivos y paquetes intactos; procesos perdidos |
| Análisis TypeScript | Primer diagnóstico a los 15 s tras despertar; 5 s en caliente |
| Archivos | 500 archivos (3 MB comprimidos): 1,9 s de subida y 1,8 s de bajada, sin diferencias |
| Región | `europe-west4`, asignada sin pedirla |
| Aislamiento | Kernel propio. Sin acceso entre los dos sandboxes (IPv4 e IPv6) ni al servicio de metadatos |

### Lo que condiciona el diseño

- **Cortar el cliente no cierra el shell.** Tras matar los clientes quedaron dos shells vivos y el sandbox no se
  durmió; al cerrarlos, sí. El API debe terminar cada sesión explícitamente o el workspace facturará sin parar.
- **Tamaño por defecto: 4 vCPU y 4 GB.** Hay que fijar siempre `resources`. El CLI no permite tamaño ni reposo: hace
  falta el SDK o la API.
- **Límite de 50 sandboxes por entorno** en el plan actual (Hobby). Los dormidos también cuentan.
- **La destrucción por inactividad borra el disco**, y su plazo sigue corriendo mientras duerme. Hay que desactivarla
  (`destroyAfterIdleMinutes: 0`) y mantener una copia externa.
- **La salida a internet está abierta.** Un usuario puede consumir CPU y tráfico a cargo de Dakinis: hacen falta
  cuotas por usuario. La cuenta no tiene límite de gasto configurado.
- **El usuario es root dentro de su VM.** Ninguna credencial de Studio debe entrar en ella, tampoco la de Git.

### Sin probar

SDK y API HTTP con token de proyecto, el aviso de cambio de tamaño del protocolo SSH, `destroyAfterIdleMinutes: 0`,
la imagen propia, Python, la copia externa, varios usuarios a la vez y la latencia desde un servicio de Railway.

## Diseño propuesto

1. Interfaz de runtime con dos implementaciones: Docker, para desarrollo local, y Railway.
2. Un único `exec` persistente por workspace con un agente pequeño dentro, que multiplexe terminales, LSP y archivos.
   Evita el segundo de espera por operación y permite cerrarlo todo al desconectar.
3. Las revisiones de archivos se calculan en el agente, junto al disco, para no perder la detección de cambios externos.
4. Las operaciones de Git con credenciales se quedan fuera del sandbox del usuario.
5. Reposo a los 5 minutos, destrucción automática desactivada y copia periódica fuera del sandbox.

### Estado

- **Entorno**: `studio` (`0e121c5a-9a03-4be7-9305-665590c437ee`), vacío, dentro del proyecto `vivacious-fascination`.
  Comparte proyecto con Chat y Mythos, que siguen en `production`.
- **Hecho**: backend `railway` conectado al API con archivos, revisiones, terminal, LSP, Git con y sin token, copias y
  restauración. Se activa con `STUDIO_RUNTIME_BACKEND=railway`; por defecto sigue siendo `docker`.
- **Probado en Railway** (`npm run test:railway`): crear la máquina, terminal, diagnósticos de TypeScript, conflictos de
  revisión, enlaces simbólicos, reinicio del API, corte por inactividad, reactivación, clonado y actualización de un
  repositorio público, y restauración tras destruir la máquina. El token de Studio no accede a `production`.
- **Reposo**: un workspace abandonado con una terminal escribiendo sin parar se durmió a los 173 s de cortar el agente y
  volvió en 5 s con sus archivos.
- **Solo probado en local**, con contenedores en lugar de sandboxes: push con token contra un remoto HTTPS de pruebas y
  que el workspace no pueda leer ese token.
- **Falta antes de tener usuarios**: cuotas por usuario, límite de gasto en Railway, push contra un repositorio real de
  GitHub y copia fuera del disco del API. Python en Railway: solo se ha comprobado que la plantilla se construye.

Cada push con token envía el historial completo de la rama a la máquina de un solo uso; con repositorios grandes será lento.

Las plantillas se construyen una vez (20 s Node, 51 s Python); después, crear un workspace tarda unos 3 s. Un mensaje de
orden no puede pasar de 32 KB, por eso el agente viaja comprimido.

## Fuentes

[Railway Sandboxes](https://docs.railway.com/sandboxes) · [Tarifas de VM de Railway](https://docs.railway.com/pricing/plans) ·
[Precios de Fly](https://docs.fly.io/about/pricing) · [Plataformas de gVisor](https://gvisor.dev/docs/user_guide/platforms/) ·
[Subida de Hetzner](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/)
