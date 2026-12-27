# Referencia y API reales

Repositorio `jaimetalaverabermejo/ecos-de-runaterra`, rama `feature/3d-development`. Punto de comparación: `9507d9a7b2a7db6b6f031eea0125f82f3bf99d11`, JO04 con la casa nueva. La referencia de terreno/movimiento sigue siendo `prototype-3d/rice-detail.mjs`, enlazada desde `game.mjs`.

En `prototype-3d/runaterra-graphics/`:

| Archivo | API y límites |
|---|---|
| `materials.mjs` | `textures(TH,kind)` crea textura albedo, normal y rugosidad; 0 suelo, 1 madera, 2 roca. |
| `architecture.mjs` | `buildTerraceLodge(TH,unit,footprint,grain,slateMap,{top,scene})`; footprint `[x,z,w,h]` en unidades de cuadrícula, frente +Z. El grupo no crea colisiones por sí solo. Escalado a otras huellas requiere comprobar proporciones. |
| `vegetation.mjs` | `createHighCanopy(TH,unit,branchGeo,context)` devuelve toggle reversible. Requiere `pointTree,willow,top,HSH,forest,swaps,shapes,fern,forestBins,fork,sprig,spray,fan`. Adaptar esos datos y helpers en la nueva escena, no copiar las posiciones JO04. |
| `atmosphere.mjs` | `makeIonia(TH,scene,sun,renderer,height,unit,map,{landmark,moteCount})` genera motas y posprocesado de oclusión/volumetría. Requiere luz direccional con shadow depth, luz hemisférica, fog y máscara `map.Agua`. `landmark` es local al mapa. |
| `ionia-preset.mjs` | Constantes regionales iniciales; el shader mantiene parámetros propios. |
| `validate-map.mjs` | Comprueba JO04, no otros mapas; argumento opcional con ruta de baseline `.mjs`. |
| `build-preview.py` | Sustituye las cuatro implementaciones del HTML autónomo `Navori_Casa.html` exacto por los módulos, sin reconstruir assets. Ejecutar `python prototype-3d/runaterra-graphics/build-preview.py BASE.html OUT.html`. Rechaza estructuras inesperadas. Para otros mapas usar las fuentes vigentes del repositorio. |

Mantener `rice-detail.mjs` como adaptador JO04: máscaras de agua/camino, relieve, bancales, puentes, colisión y salto, además de ensamblaje del entorno. `game.mjs` conserva movimiento, cámara y escenas. El amanecer y parte de la vegetación y suelo aún viven en los adaptadores: extraer solo si necesita reutilización efectiva. No confundir primera extracción con motor universal terminado.

## Estrategia validada por Jaime: reutilización literal (JO05 v3)
No limitarse a extraer materiales y perfiles e inventar un renderizador nuevo: la comparación V2/v3 confirmó que la calidad cambia mucho. Usar `buildRice(T,U,art,context)` de `rice-detail.mjs` con los datos del mapa destino. El contexto permite inyectar dimensiones, máscaras, `top`, anclajes de árboles, escaleras, huellas de edificios y relieve; mantener intacto el contexto por defecto de JO04. Consultar el adaptador JO05 en `game.mjs` y la referencia viva `runaterra-graphics/README.md`. El piloto fue aprobado; la extensión V4 es una candidata que requiere aprobación visual completa.

- Casa: invocar `buildTerraceLodge` real, escalar al volumen y huella existente, y mantener edificios singulares con su geometría authored. Para estructuras por pisos, usar la opción `upper` en la misma función.
- Terreno y árboles: usar `buildRice` con máscaras visuales propias y todos los anclajes originales. No copiar los bancales. Conservar las funciones de movimiento y colisión de cada zona por separado. Agrupar instancias por celdas espaciales.
- Acantilados: usar las formas y el material de JO04 tanto en caras como en soportes; dividir grandes desniveles en estratos. Si dos celdas transitables tienen altura continua en su límite, no poner cara de roca entre ellas (aunque difieran las alturas de sus centros). Limitar los soportes bajo la mínima superficie transitable de la celda para evitar rocas atravesando suelo o peldaños.
- Preservar el interruptor A/B y misma pose de cámara hasta aprobar la comparación. Exportar con `build-placidium-preview.py` desde el código vigente; su plantilla contiene los assets y el motor, no sustituye los módulos fuente. `validate-city.cjs` verifica navegación y subida de escaleras en el HTML debug; `validate-preview.cjs` verifica la versión sin instrumentación. No confundir render por software con FPS del equipo de Jaime.
