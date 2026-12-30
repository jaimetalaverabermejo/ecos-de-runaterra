# Jonia integrada · V17

Construcción desde el paquete V16 de la rama 3D

    python3 build.py Ecos_de_Runaterra_V16.html Ecos_de_Runaterra_V17.html
    node --experimental-vm-modules test.mjs Ecos_de_Runaterra_V17.html
    node --experimental-vm-modules ../v16/test.mjs Ecos_de_Runaterra_V17.html

Los tres adaptadores de juego y sus constructores de geometría usan ionia-landscape.mjs e ionia-daylight.mjs. El empaquetador conserva del paquete V16 los datos de terreno, animaciones, modelos, motor de combate, interiores y menús. Elimina las tres dependencias de la escena aislada JO04. Las entradas .mjs llevan un punto de inserción para las funciones de combate de V16.

JO04 usa stand, heightAt y canCross de main-terrain. Se mantiene la escala de la isla principal. Los cinco puentes y el sauce usan coordenadas locales transformadas con worldPoint. Los siete bancales usan main-rice-profile. La bruma está anclada en coordenadas mundiales. Al viajar en barco se conserva la carga de escenas separadas.

Pruebas sin GPU con Three.js y un contexto Canvas2D simulado para las texturas. Se comprueban enlaces de módulos, geometría e instancias, alturas en las conexiones JO03–JO04 y JO04–JO05, y transitabilidad en los puentes. Falta comparar WebGL, FPS, cámara, interacción con NPC y aspecto final en equipo físico. El agua regional usa sombreado animado y no incluye el pase de reflexión planar del visor antiguo.
