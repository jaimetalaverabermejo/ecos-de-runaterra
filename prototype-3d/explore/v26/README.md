# V26 · Viajero y cámara

Desde la carpeta del HTML jugable de V25, ejecutar con Python 3

    python prototype-3d/explore/v26/build.py

El generador produce Viajero_V26.html y Ecos_de_Runaterra_V26.html. El modo solo genera únicamente el visor. Se conservan las mallas del viajero y se añaden los accesorios en sus articulaciones. Para regenerar gait.json, ejecutar clips.py con NumPy, SciPy y el shen.glb integrado en la V25. El generador ya lleva las curvas calculadas y no requiere esas dependencias.

Pruebas con Node y los módulos Three.js del propio juego

    node --experimental-vm-modules prototype-3d/explore/v26/stage.cjs
    for scene in main forest outer bandle noxus demacia; do node --experimental-vm-modules prototype-3d/explore/v26/check.cjs "$scene"; done

Las pruebas simulan el DOM, el renderizador y los eventos. Excluyen los modelos de NPC que requieren descarga. Comprueban las poses, las distancias de cámara, el movimiento y la ocultación y restauración conjunta de las instancias. No miden FPS ni comprueban la salida de la GPU.
