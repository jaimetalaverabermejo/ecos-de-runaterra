---
name: runaterra-crear-mapas
description: Crear, ampliar y corregir mapas Tiled de Ecos de Runaterra siguiendo el estilo visual validado por Jaime. Usar para exteriores, interiores, caminos, barrancos, escaleras, puentes, embarcaderos, capas, colisiones y conexiones entre zonas; conservar sus correcciones manuales y validar la navegación del juego Phaser.
---

# Crear y corregir mapas de Runaterra

## Preparar la intervención

1. Localizar el repositorio `ecos-de-runaterra`; leer sus AGENTS.md y comprobar el estado de Git. No depender de una ruta temporal de una conversación anterior.
2. Determinar los mapas autorizados. Conservar las correcciones manuales del usuario y no extender una revisión a mapas ajenos al encargo.
3. Leer [patrones de Tiled](references/patrones-tiled.md) y observar [la comparación validada](assets/escaleras-validadas.png). Usar los mapas originales del repositorio como autoridad sobre tiles y materiales; revisar JO08–JO13 para Jonia.
4. Inspeccionar capas, tilesets/TSX, firstgid, giros, portales, spawns, interacciones y patrullas antes de editar. Extraer conjuntos completos de tiles de una referencia real, sin reconstruirlos de memoria.

## Construir el mapa

- Mantener cuadrícula de 32×32 y la perspectiva del arte existente; reutilizar sus recursos.
- Dibujar caminos de **dos tiles de ancho**, también en las llegadas a escaleras. Conservar plazas amplias como plazas; comprobar curvas y uniones sin tiras de un tile ni ensanchamientos rectos a tres.
- Componer escaleras frontales de dos columnas y cinco filas: remate superior, **tres filas centrales iguales**, remate inferior. Girar el remate inferior para formar el superior.
- Poner roca en Obstacles **solo bajo las tres filas centrales** de la escalera frontal. Mantener **sin roca los remates de entrada y salida**, apoyados sobre suelo. La pared debe tocar ambos laterales de los tres tramos centrales, sin franjas vacías. No confundir roca debajo del paso con roca debajo de todos sus tiles.
- Girar los tiles de las escaleras laterales y mantener la pared continua a ambos lados del hueco en la dirección de esa pared; evitar un poste de roca aislado.
- Repetir el mismo cuerpo y pie de barranco; variar el remate superior y la silueta para crear el relieve. Colocar esquinas y transiciones de roca en GroundDetails. Conservar la identidad del material: **JO18 mantiene roca oscura**.
- Orientar puentes y embarcaderos según el cruce y la orilla. Rotar tanto cada tile como las dimensiones del conjunto, incluidos sus remates. Conservar roca bajo el tablero cuando el puente atraviese roca.
- Revisar el orden de capas: la roca queda debajo del paso. En este motor Paths permite atravesar Obstacles y Agua, pero no Vallas. Confirmar este comportamiento en el código vigente antes de aplicarlo a una zona nueva.
- Diseñar interiores acordes con el tamaño exterior, con suelo transitable, puertas coherentes y espacio para patrullas. Separar la base sólida de la casa de sus tejados/elementos AbovePlayer sin borrar la base visible.
- Conectar puertas y portales con sus destinos y retornos. Evitar llegadas dentro de transiciones automáticas. Respetar el sistema vigente de interacción y sus avisos.
- Mantener NPC con patrulla o movimiento ambiental salvo excepción explícita autorizada. Si una pared nueva corta su ruta, ajustar el recorrido cerca del lugar original y comprobar desplazamiento, pausa y reanudación.

## Validar y entregar

1. Generar los runtime desde las fuentes Tiled **antes** de comprobar la geometría jugable. Un test contra runtime antiguo puede dar un resultado falso.
2. Comprobar llegadas, puertas, retornos, faroles, interacciones, recorridos completos de NPC y accesibilidad de objetivos. Examinar tanto Paths como GroundDetails al verificar la continuidad visual del pavimento.
3. Ejecutar las comprobaciones del repositorio que correspondan. En la base de Jonia existen `scripts/check-world-maps.mjs`, `scripts/check-ionia-orders.mjs` y `scripts/check-ionia-exterior-style.mjs`; revisar su alcance y actualizar los invariantes cuando cambie un criterio validado, sin ocultar fallos reales.
4. Renderizar los tiles originales respetando los bits Tiled. Comparar antes/después con recortes de escaleras frontales, laterales, curvas y puentes, además de una vista general. No basta con que pasen las colisiones: inspeccionar la imagen.
5. Ejecutar la compilación y, si hay navegador disponible, revisar el juego. Distinguir explícitamente render Tiled, pruebas automatizadas y revisión en navegador.
6. Entregar una comparación visible y un resumen breve. Publicar el juego solo si el usuario lo ha autorizado; guardar la skill no autoriza publicar cambios del juego.

No aplicar generadores antiguos no idempotentes sobre mapas retocados sin inspeccionar su efecto. Preferir cambios delimitados y revisar el diff.
