# Referencias técnicas validadas de Jonia

Los números siguientes corresponden a los tilesets compartidos de los mapas revisados en octubre de 2026. Resolver siempre `firstgid + índice local` en el mapa actual; no copiar GID a mapas con otra asignación.

## Fuentes del repositorio

- `public/assets/world/regions/Jonia/Zones/JO08_Paso_Cumbres/JO08_Paso_Cumbres.tmj`: escalera frontal en columnas 12–13, filas 15–19 (coordenadas desde cero). Obstacles está vacío bajo las filas 15 y 19; las filas 16–18 contienen la pared. La pared adyacente continúa hasta los lados de los escalones.
- JO11: pasos laterales en columna 27, filas 16–17 y columna 62, filas 46–47. JO13: columna 55, filas 44–45. Localizar sus archivos por nombre dentro de Zones.
- JO08–JO13: cuerpos, pies y transiciones de barranco corregidos por Jaime.
- `docs/IONIA_EXTERIOR_STYLE.md`, `docs/diseno/jonia/patrones-exteriores.json`: criterios y posiciones de las escaleras de JO16–JO21; consultar la versión actual del repositorio.
- `src/data/world/regions/ionia/zones/<id>/map.json`: definición jugable; fuentes `.tmj` bajo public/assets/world. Los `.runtime.json` son derivados.

## Ensamblajes

En `Jonia_decoracion`, firstgid 2311 en estas referencias:

| Fila de escalera frontal | GID de las dos columnas |
| --- | --- |
| Entrada sobre suelo | 2370 con H+V; 2369 con H+V |
| Central 1 sobre roca | 2373; 2374 |
| Central 2 sobre roca | 2373; 2374 |
| Central 3 sobre roca | 2373; 2374 |
| Salida sobre suelo | 2369; 2370 |

Paso lateral con subida a izquierda: 2369 y 2370 con H+D; subida a derecha: 2370 y 2369 con V+D. Comprobar la orientación en el render, no solo los números.

Bits Tiled: H=`0x80000000`, V=`0x40000000`, D=`0x20000000`; máscara base `0x1fffffff`. Para un giro horario usar H+D y rotar también la huella. No eliminar estos bits al guardar el mapa.

## Suelos y barrancos

| Elemento | GID en las referencias |
| --- | --- |
| Camino de tierra, nueve piezas | 33,34,35 / 68,69,70 / 103,104,105 |
| Plaza de piedra, nueve piezas | 18,19,20 / 53,54,55 / 88,89,90 |
| Roca clara: frente, cuerpo, pie | 2294; 2300; 2306 |
| Roca oscura JO18: frente, cuerpo, pie | 1722; 1746; 1761 |
| Transiciones claras en GroundDetails | 2284,2286,2296,2298 |
| Transiciones oscuras equivalentes | 1694,1697,1724,1727 |

En `Bloque_marfil_32` con firstgid 2281, cuerpo local 19 y pie local 25; transiciones locales 3,5,15,17. Repetir cuerpo y pie, sin alternar sus variantes al azar. Revisar los remates externos para que no quede una grieta en la pared.

La piedra de las plazas puede estar en Paths **o GroundDetails**. No tratar GroundDetails como una capa vacía al estudiar los caminos.

## Puentes

Tablero horizontal: fila superior 2351, repetición 2352, remate 2353; fila inferior 2359, repetición 2360, remate 2361. Rotar huella y tiles para un paso vertical; no apilar varios tableros sin coherencia. Un embarcadero sale de la orilla al agua; un puente comunica dos orillas.

## Lectura de la imagen adjunta

`assets/escaleras-validadas.png` muestra ANTES a izquierda y CORREGIDO a derecha, con la referencia JO08 debajo. La corrección aprobada elimina roca de ambos remates y rellena la franja junto a las tres filas centrales. Usar el panel corregido y la referencia como guía; no reproducir el panel anterior.
