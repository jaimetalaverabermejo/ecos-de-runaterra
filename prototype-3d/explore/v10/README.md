# V10 · Menú de aventura

Construir desde esta rama con `node prototype-3d/explore/v10/build.mjs Ecos_de_Runaterra_V10_Menus.html`. Servir por HTTP o abrir la exportación HTML en un navegador WebGL 2.

V9 se reconstruye desde la misma instantánea V8 y cuatro módulos JO04 originales. La interfaz se incorpora al contenedor de exploración y pausa explícitamente los seis bucles mientras está abierta. Esc/P, botón Menú y Start (mando); Mapa abre el atlas existente. Guardar invoca la persistencia original de la escena. No altera el autoguardado ni la entrada inicial V9; no es todavía un sistema de perfiles/carga de partida. Salir muestra una pantalla de pausa con opción de continuar, en lugar de la pantalla de título 2D. Las pantallas Equipo, Registro, Bolsa y Misiones usan datos de demostración aislados, no la campaña 2D; música y reasignación de controles pendientes.

Prueba HTTP en Edge: carga del arrozal, apertura de Equipo, Registro de ecos, Bolsa y Misiones, guardado de posición y cierre con reanudación; sin errores JS en esa prueba. Sintaxis revisada en los seis módulos de escena y scripts del contenedor. No se ha recorrido cada región ni probado un mando físico.
