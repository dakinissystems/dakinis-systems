# Dónde ejecutar los workspaces

Fecha: 2026-12-29. Precios consultados ese día, sin impuestos; confirmar antes de contratar.

## Recomendación

**Hacer una prueba de concepto con Railway Sandboxes.** Cada workspace sería una VM aislada, en el proveedor que
Dakinis ya usa. Elimina de raíz tres de los riesgos altos: socket de Docker, kernel compartido y acceso a la red
interna. A cambio, hay que sustituir la capa de Docker del API.

**Plan B: Fly Machines**, si la terminal o la persistencia no convencen en la prueba.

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

## Qué debe responder la prueba con Railway

1. **Terminal**: ¿se obtiene un PTY con cambio de tamaño? La documentación del SDK describe entrada interactiva y
   reconexión, pero no menciona PTY; SSH es la alternativa.
2. **Persistencia**: comportamiento con `destroyAfterIdleMinutes: 0` y copia externa de los archivos. Un sandbox
   destruido pierde su disco.
3. **Tiempo** hasta tener terminal y análisis al despertar.
4. **Archivos**: el API los lee hoy del disco local; pasaría a leerlos del sandbox, manteniendo las revisiones.
5. **Región** europea disponible.

En el código, el cambio se concentra en `services/runtime.js`, `services/docker.js` y `lib/workspace-fs.js`.

## Fuentes

[Railway Sandboxes](https://docs.railway.com/sandboxes) · [Tarifas de VM de Railway](https://docs.railway.com/pricing/plans) ·
[Precios de Fly](https://docs.fly.io/about/pricing) · [Plataformas de gVisor](https://gvisor.dev/docs/user_guide/platforms/) ·
[Subida de Hetzner](https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/)
