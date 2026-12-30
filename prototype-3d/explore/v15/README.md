# V15 · Visores centrados y animaciones de combate

Construir: `node prototype-3d/explore/v15/build.mjs Ecos_de_Runaterra_V15.html`. Opcionalmente puede pasarse la V14 verificada como tercer argumento.

- Visores centrados por bounding box sin perder las escalas relativas; ficha compacta y mapa con zonas conocidas aproximadas en dorado.
- Cámara de combate más cercana y desplazada para liberar la parte inferior del HUD. Conserva la formación exterior y proporciones de V14.
- Tabla de clips existentes en diez GLB: básicos y Q/W/E/R, variantes de Riven y Shen; para Mantra de Karma se usa el clip de canalización disponible. Los clips se encadenan, aplican impacto hacia el 57% del progreso y retornan al reposo. Hay un timeout defensivo para evitar bloqueos.
- Se mantienen los cinco ecos de equipo como disponibles en el banco de práctica. No incorpora nuevas animaciones, efectos visuales de habilidades, proyectiles ni el motor 2D completo. Las animaciones no equivalen aún a una representación de todas las mecánicas especiales.
