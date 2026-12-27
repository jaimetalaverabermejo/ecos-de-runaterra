---
name: runaterra-crear-pixel-art
description: Crear el arte pixel art de campeones de Ecos de Runaterra a partir del nombre o una imagen de referencia y producir un pack coherente con 12 frames de overworld, portrait, batalla frontal y trasera. Usar cuando se pide generar el arte nuevo o completar un pack; encadenar runaterra-preparar-sprites para entregar los PNG del juego. Si solo hay que adaptar una lámina ya creada, usar directamente la skill de preparación.
---

# Crear pixel art de Runaterra

Crear un único diseño reconocible y trasladarlo a las cuatro piezas del juego. Mantener separadas la generación artística y la exportación técnica. No modificar la skill de preparación por una dificultad del generador.

## Entradas y referencias

- Usar la imagen adjunta y el nombre indicado para identificar apariencia, skin y forma. Con una referencia clara, proceder sin pedir confirmación. Si una vista oculta no está documentada, inferirla de forma conservadora; no inventar armas ni accesorios. Preguntar solo si una ambigüedad importante impide elegir personaje/forma.
- Mantener el estilo establecido sin volver a pedir al usuario imágenes que ya están incluidas aquí. Inspeccionar las referencias locales con view_image antes de enviarlas al generador:
  - `assets/style-overworld.png`: Teemo antiguo, referencia SOLO de lenguaje visual, nunca de tamaño, densidad final o fuente para ampliar, NO referencia de animación o equipamiento perfecto.
  - `assets/style-portrait.png`: portrait de Jaime, referencia de busto y acabado.
  - `assets/style-battle-front.png` y `assets/style-battle-back.png`: Garen, referencias de acabado y ángulo de combate.
- Dar a cada imagen un rol explícito: identidad del campeón, estilo o diseño generado que debe conservarse. No transferir a otro campeón la ropa, armas, colores, proporciones específicas o escenario de estos ejemplos.
- Para varias formas (p. ej., Mini/Mega Gnar), trabajar un pack por forma, con identidad y diferencias explícitas. No aplicar la misma escala corporal a todas automáticamente.

## Contrato de salida

| Pieza | Entrega técnica final | Contenido |
| --- | --- | --- |
| overworld.png | 288 × 384, 3 × 4 celdas de 96 × 96 | Filas abajo, arriba, izquierda, derecha; columnas paso A, idle, paso B |
| portrait.png | 160 × 160 | Busto reconocible, coherente con las otras piezas |
| battle/front.png | 320 × 320 | Personaje completo de frente/tres cuartos, pose de combate |
| battle/back.png | 320 × 320 | Mismo personaje desde atrás/tres cuartos, mismo equipo |

Dibujar pixel art limpio de RPG 2D GBA/NDS, algo más detallado que Pokémon GBA. Usar formas legibles y agrupaciones de píxeles claras, contornos oscuros de color, paleta contenida y sombreado por bloques. Evitar pintura suave, blur, gradientes, contornos blancos, textura de alta resolución y efectos HD-2D. Pedir transparencia real; nunca tablero de transparencia dibujado ni fondo negro opaco. No añadir texto, cuadrícula, etiquetas, suelo ni escenario. Añadir efectos solo si son parte del encargo o indispensables al diseño; conservar la legibilidad corporal y evitar halos.

Aplicar el estándar oficial para juego de 960×540. REHACER desde cero o reconstruir desde la referencia de identidad: jamás ampliar sprites antiguos ni aplicar filtro pixelado a ilustración HD. Trabajar al tamaño final y añadir detalle real en silueta, materiales, ropa y expresión. Los ejemplos antiguos sirven solo para continuidad de universo; no congelar su bajo nivel de detalle. Mantener detalle comparable entre campeones nuevos. Respetar tamaño relativo: yordles pequeños, campeones grandes y Mega Gnar imponentes, con ocupación útil sin grandes vacíos.

No prometer que imagegen devuelve dimensiones nativas. Comprobar sus bytes; si devuelve otro tamaño, solo permitir adaptación NEAREST y revisión a resolución final, nunca interpolación. Si el detalle final sigue siendo pobre, reconstruir la pieza. Alfa real, contornos de píxel limpios, sin blur, AA, HD-2D ni pintura suave. El exportador no convierte automáticamente una ilustración en pixel art.

## Flujo de creación

1. Leer la skill imagegen disponible y [references/prompts.md](references/prompts.md). Usar la herramienta integrada de generación por defecto. Este flujo autoriza recorte, reducción y alineación mediante código en la fase técnica, tal como pidió el usuario; no sustituir la creación artística por dibujos procedurales ni usar una API alternativa sin autorización.
2. Definir internamente una ficha breve del diseño: silueta, paleta, ropa, arma(s), mano/lado corporal de cada accesorio, cabello, cola, montura, rasgos visibles por detrás. Establecer que «mano derecha» es la del personaje y cambia de posición en pantalla según la vista. Para personajes voladores, escoger anclaje de cuerpo/aeronave; no inventar apoyo de pies.
3. Generar primero batalla frontal para establecer el diseño. Reutilizar ese resultado junto a la referencia de identidad para batalla trasera y portrait. Generar overworld usando ese diseño y el ejemplo de densidad de píxel, adaptando su detalle a celdas nativas de 96 px y vista cenital/semicenital. Hacer una llamada por pieza; no pedir el pack entero en una única lámina. Mantener al personaje aislado y totalmente dentro del encuadre.
4. Pedir el overworld como una hoja dedicada de 12 frames claramente separados. Antes de exportar, contar los frames y revisar orientación, alternancia de paso, continuidad de arma/ropa y tamaño. Los frames idle deben conservar los accesorios. No reflejar automáticamente personajes asimétricos para fabricar la vista opuesta.
5. Si una pieza falla, corregir solo esa pieza. Si la hoja de overworld sigue fallando, generar una fila de tres frames para la dirección afectada, usando el idle/diseño ya válido como referencia. Si ni esa fila mantiene la identidad, trabajar los frames afectados individualmente. No duplicar un idle y etiquetarlo como paso; tampoco aceptar un giro de dirección como animación de andar.
6. Hacer como máximo dos intentos de corrección por pieza o fila fallida en esa ejecución. Después entregar lo aprovechable, señalar la pieza pendiente y el defecto concreto; no prolongar llamadas sin límite ni presentar un fallo como pack final. Si solo un error de distribución se resuelve con recorte/traslación, pasar directamente al exportador.
7. Localizar y leer la skill `runaterra-preparar-sprites` por su nombre en el catálogo o en los SKILL.md personales. No depender de un ID de instalación fijo ni de rutas de una conversación. Aplicarla automáticamente cuando se pide un pack para el juego: extracción por pieza/frame, escala uniforme por forma, anclajes, alfa, cuatro PNG, manifest.json, ZIP con rutas public/assets/champions/<champion-id>/ y forms/<form-id>/, guías y animación. Si falta la skill, conservar el arte creado y explicar que falta la fase de exportación; no afirmar que se completó.
8. Inspeccionar la exportación real a tamaño nativo y ampliación entera. Comprobar que la reducción conserva rasgos, ojos, arma y silueta, y que no hay contaminación de piezas vecinas. Revisar movimiento en la animación. Corregir primero posición/pivote; si el problema está en el dibujo, volver a la pieza artística afectada dentro del límite anterior.
9. Guardar con Library los archivos finales y las fuentes aprobadas necesarias para reproducirlos; en un proyecto respaldado por git, guardar allí según la tarea. Entregar los cuatro PNG limpios por campeón/forma, manifest.json y ZIP de estructura completa, con guías separadas. No entregar solo una lámina o una explicación. Al recibir un nombre sin imagen, proceder con diseño base reconocible; consultar referencias cuando haga falta sin bloquear por rutina. Mantener originales y versiones aprobadas. No actualizar esta skill ni la de preparación sin una petición de cambio.

## Comunicación

Informar al empezar de que se usarán ambas skills si se pide el pack completo. No pedir aprobación entre cada generación o recorte rutinario. Ofrecer una revisión de diseño intermedia solo si el usuario la pide o una ambigüedad sustancial lo exige.

Distinguir «formato validado» de «dibujo/animación validado». No prometer consistencia perfecta al primer intento. Mencionar defectos reales pendientes con precisión y sin avisos genéricos. Si el usuario solo pide crear esta skill, no iniciar la producción de un campeón no solicitado.
