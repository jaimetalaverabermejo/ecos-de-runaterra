# V27 · El viajero

Desde la carpeta con Ecos_de_Runaterra_V26.html, ejecutar con Python 3 y NumPy

    python prototype-3d/explore/v27/build.py

El mismo modelo GLB y módulo de movimiento se incluyen en el visor y en las seis escenas jugables. head.py sustituye la geometría facial del protagonista de la V26. El algoritmo depende de los índices y nombres de ese GLB. La cabeza nueva usa colores de vértice.

poses.json incluye 48 muestras por ciclo de los clips Idle1, Walk y Run1 del modelo de Shen que acompaña al juego. Para regenerarlas, ejecutar bake.py con NumPy, SciPy y el archivo shen.glb extraído del paquete original. motion.inc adapta los ejes, las proporciones, el apoyo de los pies y la postura de las manos. La carrera se reproduce a 1,23 veces la velocidad del clip a velocidad de desplazamiento nominal.

Pruebas con Node y las dependencias Three.js integradas

    node --experimental-vm-modules prototype-3d/explore/v27/stage.cjs
    for scene in main forest outer bandle noxus demacia; do node --experimental-vm-modules prototype-3d/explore/v27/check.cjs "$scene"; done

Simulación de DOM y renderizador, con carga de personajes remotos deshabilitada. No mide la GPU.
