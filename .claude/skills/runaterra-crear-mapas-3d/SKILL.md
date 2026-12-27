---
name: runaterra-crear-mapas-3d
description: Crear y mejorar mapas 3D del proyecto Ecos de Runaterra reutilizando los módulos gráficos reales del prototipo Three.js y la referencia aprobada de los arrozales de Navori. Usar al diseñar entornos, vegetación, materiales, edificios, agua, iluminación, relieve, colisiones, pruebas jugables o vistas comparativas en 3D; no usar para mapas Tiled 2D.
---

# Mapas 3D de Ecos de Runaterra

## Preparación

1. Localizar `jaimetalaverabermejo/ecos-de-runaterra`, recuperar el último commit de `feature/3d-development` y leer `AGENTS.md` y `prototype-3d/AGENTS.md`. No comenzar desde `main`, HTML históricos ni código de memoria.
2. Abrir la escena objetivo, el mapa y las funciones de movimiento. Leer [API gráfica y referencia](references/graphics.md). Identificar qué módulos sirven y qué elementos son particulares de la zona.
3. Conservar la topología, huellas de colisión, entradas, personajes, escalas, controles y animaciones salvo petición expresa. No recrear recursos de terceros ni inventar sustitutos para los recursos originales del proyecto.
4. Fijar capturas base en cámara, posición, hora, resolución y calidad equivalentes; ejecutar validadores antes de tocar nada.

## Construcción

- Reutilizar primero los módulos de `prototype-3d/runaterra-graphics/`. No reescribirlos por defecto ni generar de nuevo el arte aprobado. Aplicar los mismos materiales procedurales, escala, técnica de copas, arquitectura e iluminación; adaptar datos regionales y los anclajes locales de forma explícita.
- Separar datos del mapa (alturas, zonas húmedas, huellas, spawns) de construcción visual. No copiar los siete arrozales, los puentes ni la posición del sauce a otro mapa. Reusar componentes, no geometría completa.
- Preferir cambios pequeños y reversibles: base, materiales, vegetación, arquitectura y efectos. Mantener semilla determinista, instancias por material/celda, sombras y distancias apropiadas. Evitar meter más objetos indistintamente o invadir caminos.
- Compartir una única superficie entre render y movimiento: al modificar elevación, actualizar pendientes, colisión y aterrizaje. Validar escalones, puentes, agua, contornos de edificios y huecos. La niebla y efectos se anclan al mundo, no a la cámara.
- Preservar el protagonista y NPC del proyecto. No regenerar modelos ni animaciones por un ajuste de escenario. Comprobar desplazamiento y conversación de NPC según las excepciones documentadas.
- Si falta un módulo reutilizable, extraer la implementación aprobada e inyectar dependencias sin modificar el resultado; documentar API, límites y prueba. No declarar un componente independiente si aún depende de la escena.

## Validación y entrega

1. Ejecutar `node --check` de los módulos cambiados y `node prototype-3d/runaterra-graphics/validate-map.mjs`. Para una refactorización de JO04 usar también el archivo fuente base como argumento para comparar muestras de alturas, colisión, saltos, máscaras y dos extremos. No considerar ese test de JO04 suficiente para un mapa distinto.
2. Servir `prototype-3d/index.html` por HTTP. Probar WebGL y la carga/errores de consola. Jugar una ruta real: andar, correr, saltar/aterrizar, colisión, puentes, escaleras, cámara y cambio de zona si aplica. Comparar cámara y resolución idénticas antes/después, incluyendo vista cercana y gameplay. No afirmar pruebas de acciones no realizadas. Si no hay navegador, declarar la limitación.
3. Comprobar rendimiento con el mismo dispositivo/escala, sin declarar FPS representativos desde render software. Mantener capturas y preview jugable cuando sea posible. No estimar consumo real de cuota sin un dato medido.
4. Revisar diff y guardar solo cambios autorizados en la rama 3D. No fusionar, desplegar ni modificar otros mapas sin autorización. Informar de los resultados, limitaciones, diferencias y próximos pasos.
