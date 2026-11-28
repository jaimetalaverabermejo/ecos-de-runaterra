# Tilesets del sur de Runaterra

En Tiled, añade el TSX de la región como tileset externo. Cada TSX tiene su PNG al lado. Las hojas usan celdas de 32 × 32. Los archivos `.bloques.json` indican columna, fila, ancho y alto desde cero para los módulos que se colocan como sello.

| Carpeta | Tilesets | Contenido |
|---|---|---|
| Shurima | `EdR_Desierto_modular_32`, `EdR_Agua_y_asentamientos_32` | Dunas, arena, grava, arenisca, riberas, acueducto y asentamientos. |
| Shurima | `EdR_Capital_Solar_32`, `EdR_Disco_Solar_32`, `Palacio`, `Disco_Solar`, `Canon_32` | Arquitectura modular, disco pequeño del kit original, palacio con azotea revisada, disco monumental flotante y cañón de agua animado. Para el palacio, coloca el disco monumental 11 celdas a la derecha y 3 hacia arriba respecto al origen del edificio. |
| Shurima | `Necropolis_32` | Base funeraria y piezas de los cuatro recintos. |
| Ixtal | `Ixtal_32` | Selva, raíces, copas, caliza y transiciones de ribera. |
| Icathia | `Icathia_32`, `Vacio_decoracion_32`, `Vacio_organico_32`, `Vacio_mixto_32` | Ruinas, brecha, Torre de Zilean y decoraciones superpuestas. La hoja mixta conserva verde y gris visibles bajo la invasión violeta. |
| Targon | `Targon_32`, `Targon_empalmes_32`, `Targon_entradas_32` | Terreno alpino y piezas astrales, pizarra continua con escaleras laterales, nichos y portada del Consejo. Para la cornisa, usa empalmes y entradas juntos. |

En Targon, repite la pizarra de `estratos_A` por fase cada seis celdas en ambos ejes. La altura del borde derecho de cada pieza debe coincidir con la altura del borde izquierdo de la siguiente. Coloca los nichos y la portada con su borde inferior al ras del inicio del suelo transitable.

Las capas, colisiones, portales y efectos se configuran al montar cada mapa.
