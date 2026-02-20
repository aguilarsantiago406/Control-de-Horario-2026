# Debugging Log - Control Horario MVP

## Bug 1: Error de Asincronía en el Cronómetro
- **Problema**: El cronómetro del Dashboard no se actualizaba correctamente cuando el usuario cambiaba de pestaña o bloqueaba el dispositivo.
- **Causa**: `setInterval` no es garantizado por el navegador en pestañas inactivas.
- **Solución**: Se refactorizó la lógica para calcular la diferencia de tiempo basada en `Date.now()` contra la hora de inicio guardada en el estado, en lugar de solo incrementar un contador local.

## Bug 2: Botón de "Iniciar Jornada" oculto en móviles
- **Problema**: En dispositivos con pantallas pequeñas (como iPhone SE), el botón principal quedaba fuera del viewport.
- **Causa**: Uso de `h-screen` rígido en el layout sin considerar el padding del teclado o la barra de navegación del navegador móvil.
- **Solución**: Se cambió el layout a `min-h-screen` y se ajustaron los márgenes con clases responsivas de Tailwind CSS (`sm:mb-8`, etc.).
