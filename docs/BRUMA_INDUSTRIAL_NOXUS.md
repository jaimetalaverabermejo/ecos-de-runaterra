# Bruma industrial de Noxus

Los nueve mapas exteriores de Noxus tienen luz ambiente tenue y dos capas de humo color carbón en Phaser. La referencia visual es una ciudad industrial del siglo XIX. La capital, Basilich e Ironspike tienen los perfiles más densos, mientras que los caminos abiertos conservan más claridad. El Bastión interior conserva su propia iluminación.

Las capas se desplazan a velocidades distintas incluso con el personaje quieto. Con movimiento reducido conservan su densidad y se detiene la deriva automática. Los personajes y la interfaz se dibujan por encima del humo. La bruma está activa por defecto en estos exteriores. Para recuperar la vista despejada durante una comparación, añade `?noxusAir=clear` a la URL.

## Capturas

Las imágenes comparan los mismos puntos de vista. La columna intermedia conserva el primer ajuste, antes de espesar el humo.

| Lugar | Vista despejada | Bruma inicial | Bruma más densa |
|---|---|---|---|
| Capital, plaza del Bastión | [Antes](media/noxus-aire-industrial/capital-clear.png) | [Primer ajuste](media/noxus-aire-industrial/capital-humo-suave.png) | [Después](media/noxus-aire-industrial/capital-smoke.png) |
| Ironspike, embarque de la cantera | [Antes](media/noxus-aire-industrial/ironspike-clear.png) | [Primer ajuste](media/noxus-aire-industrial/ironspike-humo-suave.png) | [Después](media/noxus-aire-industrial/ironspike-smoke.png) |

## Playwright

La comparación con y sin bruma comprobó que se podía recorrer la plaza, que el humo se desplazaba con el personaje quieto, que la opción de movimiento reducido detenía la deriva y que el efecto exterior desaparecía al entrar en el Bastión.

## Vídeos del humo en movimiento

Playwright grabó diez segundos por vídeo desde los mismos puntos, con el personaje quieto. Las dos capas conservan su densidad. La deriva horizontal configurada pasó de 9 a 11,5 unidades por segundo en la primera capa, y de 14 a 17,5 en la segunda.

| Lugar | Velocidad anterior | Bruma más rápida |
|---|---|---|
| Capital, plaza del Bastión | [Vídeo anterior](media/noxus-aire-industrial/capital-bruma.webm) | [Vídeo nuevo](media/noxus-aire-industrial/capital-bruma-rapida.webm) |
| Ironspike, embarque de la cantera | [Vídeo anterior](media/noxus-aire-industrial/ironspike-bruma.webm) | [Vídeo nuevo](media/noxus-aire-industrial/ironspike-bruma-rapida.webm) |


## Suite completa tras aumentar la velocidad

`npm run build` terminó con código 0. Pasaron las comprobaciones del repositorio, la integración de Noxus, TypeScript y la compilación de producción con Vite.

## Luz cálida de la capital

En la capital de Noxus, **47 puntos de luz ámbar** se superponen a la bruma en Phaser. Los halos se anclan a las llamas de los faroles, los braseros y las antorchas esculpidas en las estatuas. Los faroles tienen un halo más pequeño y los braseros cubren más superficie. Phaser sigue siendo el modo predeterminado y aplica esta iluminación al entrar en la capital.

### Comparación con la bruma activa

1. Abre el juego con la URL habitual y carga una partida en la capital para ver la luz cálida.
2. Añade `?noxusLights=off` a la URL y vuelve a cargar el mismo guardado. Este parámetro desactiva los halos ámbar. Usa la bruma normal en ambas pasadas dejando fuera `noxusAir=clear`.

| Encuadre en la capital | Antes, con bruma | Después, con bruma y luz cálida |
|---|---|---|
| Plaza del Bastión | [Captura](media/noxus-luz-ambar/plaza-base.png) | [Captura](media/noxus-luz-ambar/plaza-ambar.png) |
| Farol de calle | [Captura](media/noxus-luz-ambar/farol-base.png) | [Captura](media/noxus-luz-ambar/farol-ambar.png) |
| Braseros | [Captura](media/noxus-luz-ambar/braseros-base.png) | [Captura](media/noxus-luz-ambar/braseros-ambar.png) |

Playwright capturó los mismos encuadres con la bruma activa en ambas variantes y la deriva detenida mediante la preferencia de movimiento reducido. Confirmó 47 halos con la configuración predeterminada y cero al añadir `?noxusLights=off`. Al cambiar a Ironspike, la bruma seguía activa y los halos de la capital desaparecieron. Las dos pasadas terminaron sin errores de página.

### Suite completa tras añadir la luz cálida

`npm run build` terminó con código 0. Pasaron las comprobaciones del repositorio, la integración de Noxus, TypeScript y la compilación de producción con Vite. Vite avisó del tamaño de algunos archivos generados.

### Parpadeo de faroles y braseros

En Phaser, cada halo de la capital varía suavemente de intensidad con un desfase propio. La bruma sigue desplazándose durante la oscilación. Al activar la preferencia de movimiento reducido, los halos quedan a intensidad fija y se detiene la deriva automática del humo. `?noxusLights=off` desactiva los halos completos y mantiene visible la bruma.

Playwright grabó diez segundos con el personaje quieto en la plaza del Bastión, en `(1792, 2646)`. La prueba registró el desplazamiento del humo y comprobó que los halos cercanos variaban de intensidad en momentos distintos. Al activar movimiento reducido se estabilizaron tanto la bruma como la luz.

[Parpadeo con bruma en movimiento](media/noxus-luz-ambar/capital-parpadeo.webm) · [Grabación anterior desde el mismo punto, con bruma y sin halos ámbar](media/noxus-aire-industrial/capital-bruma-rapida.webm)

#### Suite completa tras añadir el parpadeo

`npm run build` terminó con código 0. Pasaron las comprobaciones del repositorio, la integración de Noxus, TypeScript y la compilación de producción con Vite.

## Humo de chimeneas de la capital

Las chimeneas de la **forja del ejército** y la **posada de la puerta sur** emiten humo de carbón en Phaser. Los penachos nacen en la boca de la chimenea, ascienden, se inclinan con el viento y se ensanchan mientras pierden opacidad hasta mezclarse con la bruma. **Phaser sigue siendo el modo predeterminado.** Con `?noxusAir=clear` se desactivan la bruma y el humo de las chimeneas para comparar.

Playwright grabó diez segundos en cada tejado con el personaje quieto. Verificó que los penachos cambiaban de posición mientras se desplazaba la bruma y que ambos efectos se quedaban quietos con movimiento reducido. Las dos grabaciones terminaron sin errores de página.

- [Forja del ejército](media/noxus-chimeneas/forja-bruma.webm)
- [Posada de la puerta sur](media/noxus-chimeneas/posada-bruma.webm)

### Suite completa tras añadir las chimeneas

`npm run build` terminó con código 0. Pasaron las comprobaciones del repositorio, la integración de Noxus, TypeScript y la compilación de producción con Vite.

## Versión publicada

La atmósfera se integra sobre los mapas vigentes de la campaña. En la capital actual, el efecto detecta tres chimeneas por su tile. Las grabaciones anteriores muestran dos de ellas, en la forja del ejército y la posada de la puerta sur. La tormenta de Shurima está disponible como prueba jugable independiente en `/shurima-sandstorm.html`, dentro del mismo sitio.
