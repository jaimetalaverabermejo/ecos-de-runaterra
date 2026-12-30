# Jonia · V18
Construir con python3 build.py Ecos_de_Runaterra_V17.html Ecos_de_Runaterra_V18.html
y comprobar con node --experimental-vm-modules test.mjs Ecos_de_Runaterra_V18.html.

Se reutilizan carve, shapes, patina, meadowTexture, stalks, herb y el entorno de createLook del módulo rice-detail-v6 del proyecto. La distribución, las alturas, las sombras de contacto y el material de caminos se adaptan al terreno regional. Los detalles de primer plano se agrupan por celdas de 10 unidades. JO04 calcula los vértices del agua y de sus orillas en las mismas coordenadas. El sombreado simula destellos, sin reflexión planar. No se incluyen la escena, cámara o controlador antiguos.

El test ejecuta los constructores Three.js sin GPU, con Canvas2D simulado. No acredita la comparación visual o los FPS.
