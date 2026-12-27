---
name: runaterra-preparar-sprites
description: Preparar y validar assets de Ecos de Runaterra con el estándar 960×540, frames de 96 px, batallas de 320 px y portrait de 160 px. Exportar PNG transparentes, manifest y ZIP con carpetas por campeón y forma. Usar tras generar arte nuevo o recibir piezas para adaptar; nunca ampliar sprites antiguos para migrarlos.
---

# Preparar sprites de Runaterra

Aplicar el estándar oficial nuevo. Crear detalle real con `runaterra-crear-pixel-art` cuando el origen sea antiguo o insuficiente; no estirar sprites ni presentar una ampliación como reconstrucción. Este flujo autoriza el postproceso técnico por código solicitado por el usuario.

## Contrato

| Ruta relativa al campeón | Tamaño | Contenido |
| --- | --- | --- |
| overworld.png | 288 × 384 | 3 × 4 frames de 96 × 96 |
| portrait.png | 160 × 160 | Busto legible |
| battle/front.png | 320 × 320 | Frente o tres cuartos de combate |
| battle/back.png | 320 × 320 | Espaldas coherentes con el frente |

Usar `public/assets/champions/<champion-id>/`, y repetir las cuatro piezas en `forms/<form-id>/` para cada forma indicada o inequívoca en la referencia. Usar identificadores kebab-case. Crear ZIP con esa estructura y manifest.json en su raíz; las rutas del manifest son relativas a la carpeta del campeón, incluidas `forms/...`. No incluir guías dentro del juego ni del ZIP final.

## Procedimiento

1. Inspeccionar imágenes, dimensiones y alfa. Identificar las 12 poses, portrait, frente y espalda por forma. No confundir tablero dibujado con transparencia. Dibujar/reconstruir a resolución final con el nuevo detalle; si el generador devuelve otra medida, inspeccionar y adaptar con nearest neighbor solamente, sin afirmar que produjo resolución nativa. No ampliar fuentes pequeñas. Una declaración de origen no prueba calidad: revisar dibujo.
2. Leer [references/manifest.md](references/manifest.md). Marcar cajas por pieza en coordenadas originales; no asumir una cuadrícula en una lámina mixta. Conservar accesorios y componentes desconectados. Eliminar fondo opaco mediante máscara dirigida revisada, nunca eliminando globalmente un color del campeón. No inventar piezas cortadas.
3. Preparar un manifiesto de extracción que incluya campeón base y formas. Ejecutar `python scripts/prepare_pack.py INPUT.json OUTPUT` en una carpeta nueva. No confundir este input con el manifest.json de entrega. El script requiere las cuatro piezas por variante, alfa binario y dimensiones exactas antes de crear ZIP; conserva fuentes y guías en la revisión.
4. Overworld: filas abajo/arriba/izquierda/derecha, columnas paso A/idle/paso B. Usar escala uniforme entre los 12 frames. Valores iniciales: margen 8, eje X=48, apoyo exclusivo Y=88 (último píxel de apoyo Y=87), ocupación máxima 80×80. No son una aprobación artística ni una obligación de igualar alturas corporales. Usar `pivot` anatómico en todos los frames para alinear pies; la base de silueta solo vale si realmente coincide con los pies. Para colas bajo el apoyo ajustar `foot_y` a una línea común menor y mantener espacio hasta Y=88. Para vuelo/monturas usar anclaje corporal estable.
5. Ajustar ocupación a tamaño relativo y referencias nuevas: yordles pequeños, grandes más imponentes, sin miniaturas perdidas en el lienzo. Comparar altura del cuerpo, no solo la caja de armas. Si faltan píxeles para aprovechar el espacio con detalle, reconstruir; nunca aumentar escala sobre 1. Batallas comparten escala si sus fuentes son comparables; permitir escalas explícitas por vista para igualar cuerpo. Márgenes iniciales de batalla 12 px y base308; portrait margen8 y base160. No recortar salientes ni deformar.
6. Inspeccionar PNG a tamaño nativo y ampliación entera, guías y GIF. Revisar pies/anclaje, 12 frames, orientación, pasos distintos, equipo, silueta, detalle y ausencia de blur/AA. El script acredita dimensiones, alfa binario y ausencia de interpolación en su propio proceso; no demuestra que la fuente carezca de pintura suave ni prueba anatomía. Limpiar alfa o cuantizar razonablemente si ayuda sin perder diseño. Corregir dibujo con imagegen si es necesario; no arreglar anatomía por recolocación.
7. Guardar PNG, ZIP y manifest mediante Library, o dentro del proyecto ya respaldado por git según la tarea. Entregar enlaces a las cuatro piezas por forma, ZIP y manifest. Mantener guías/GIF separados. Preservar versiones aprobadas. Si falta arte válido, indicar la pieza pendiente y no presentar un ZIP completo ficticio.

Proceder sin aprobaciones rutinarias. Distinguir formato validado de calidad visual revisada. No aplicar medidas antiguas salvo petición explícita de exportación legacy independiente.
