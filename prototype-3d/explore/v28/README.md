# V28 · Marcha y carrera de Sett

Con Ecos_de_Runaterra_V27.html en el directorio de trabajo, ejecutar python prototype-3d/explore/v28/build.py. El archivo sett.inc contiene el módulo de movimiento del visor aprobado. Se conservan Idle1 y los ajustes de reposo de la V27. La marcha utiliza Run_Slow y la carrera Run_Base, con la cadencia y adaptación del visor.

Para probar la integración, ejecutar desde ese directorio

    for scene in main forest outer bandle noxus demacia; do node --experimental-vm-modules prototype-3d/explore/v28/check.cjs "$scene"; done

Con Viajero_V27.html y Viajero_Sett.html también presentes, ejecutar node --experimental-vm-modules prototype-3d/explore/v28/compare.cjs para contrastar las transformaciones de cada malla durante los ciclos estabilizados. Las pruebas utilizan los módulos Three.js del juego y simulan el DOM y el renderizador. No miden FPS ni descargan los NPC externos.
