# Plantillas de generación por pieza

Usar estas plantillas como especificaciones, no como texto que copiar sin adaptar. En cada llamada incluir solo las imágenes necesarias, con su rol explícito. Si las imágenes tienen rutas locales, inspeccionarlas antes de pasarlas a imagegen. Pedir transparencia real y usar el resultado como referencia en llamadas posteriores.

## Bloque compartido

- Uso: asset de RPG 2D Ecos de Runaterra, base 960×540. Reconstrucción nueva, nunca upscale de sprites viejos.
- Identidad: [campeón/skin/forma] según imagen [n].
- Referencia de estilo: imagen [n]; conservar lenguaje visual, no copiar personaje ni ampliar su arte antiguo.
- Invariantes: [ficha concreta con paleta, silueta, ropa, arma y mano corporal, proporciones, detalles posteriores].
- Técnica: pixel art limpio, colores agrupados, sombras escalonadas, sin suavizado, ni alta resolución pintada con filtro pixelado.
- Fondo: transparencia real, sin sombras de suelo, escenario, cuadrícula, texto, números ni marco. Todo el personaje/accesorios completos dentro del lienzo.

## Batalla frontal

Crear SOLO una vista frontal/tres cuartos de combate, cuerpo completo, pose legible. Destino final 320×320. Dibujar detalle real para 320 px, ocupación útil y silueta legible. Mantener visibles y coherentes los accesorios de la ficha. No crear otras vistas en esta imagen.

## Batalla trasera

Crear SOLO la vista trasera/tres cuartos del diseño ya generado. Usar frontal [n] para mantener ropa, paleta, proporciones y equipamiento. Mostrar la parte posterior real, no un reflejo horizontal de la vista frontal. Respetar la misma mano corporal del arma. Destino final 320×320 y escala corporal comparable a frontal. Evitar que accesorios se oculten por confundir izquierda/derecha de pantalla.

## Portrait

Crear SOLO un portrait del mismo diseño: cabeza y parte superior del torso, expresión reconocible, encuadre de busto. Destino final 160×160. No convertirlo en una miniatura de cuerpo completo ni reducir demasiado la cara para mostrar un arma enorme. Dejar completas las orejas y elementos de la cabeza cuando sea posible; no cortar accidentalmente el contorno superior. Usar márgenes y encuadre coherentes con la referencia de portrait.

## Overworld

Crear SOLO hoja de overworld con exactamente 12 dibujos, 3 columnas y 4 filas claramente separadas sobre transparencia. Destino final 288×384 con celdas 96×96; dibujar detalles reales nuevos en ropa, materiales y rostro aptos para celdas nativas de 96 px.

Filas: 1 abajo/frontal; 2 arriba/espaldas; 3 perfil izquierdo; 4 perfil derecho.
Columnas: 1 paso A; 2 idle; 3 paso B (avance contrario al A).

Mantener misma escala y cuerpo centrado. Vista cenital/semicenital. Línea de apoyo inicial Y=88, eje X=48, área segura X=8..87/Y=8..87. En personajes voladores, conservar altura relativa y centro del vehículo; no imponer pasos humanos. Los accesorios no desaparecen en idle. Mantener diseño, dirección y mano corporal, con variación solo del movimiento. No mezclar portrait ni imágenes de batalla. No dibujar las guías.

## Corrección focalizada

Corregir [defecto observado] en [pieza/fila/frame]. Mantener [invariantes concretos de la salida buena] sin rediseñar las otras partes. Usar [imagen buena] como referencia de identidad y [pieza defectuosa] como objetivo de edición. Si se crea una fila sustituta, pedir exactamente tres frames de la misma dirección, alternancia paso A/idle/paso B y misma escala. Exportar/recomponer luego mediante la skill de preparación.

## Límites conocidos

- Las dimensiones solicitadas pueden no coincidir con las devueltas: validar bytes, no la promesa del prompt.
- Una generación grande puede degradarse mucho al reducir; resolver con simplificación del diseño, no solo con más nitidez.
- La dirección correcta no garantiza que el arma esté en la mano correcta.
- Una cuadrícula correcta no demuestra una animación buena.
- No heredar defectos de los ejemplos de estilo: algunos idle antiguos pierden armas; algunas hojas cambian accesorios de lado.
