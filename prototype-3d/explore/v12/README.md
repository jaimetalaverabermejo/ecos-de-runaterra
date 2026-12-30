# V12 · Arena de combate

Construir: `node prototype-3d/explore/v12/build.mjs Ecos_de_Runaterra_V12_Combate.html`. Opcionalmente indicar un HTML V11 verificado como segundo argumento. No modifica mapas, narrativa ni main. Incluye datos de nueve ecos procedentes del contenido 2D; utiliza modelos existentes y una arena aislada de la campaña. Preview de equipo y registro con idle a 24 FPS y sin render si el menú está cerrado. Diálogos centrados con degradado continuo sin backdrop blur.

Arena de prueba: 1v1 y 2v2, maestría 8, elección de acciones y objetivos, prioridad y velocidad, enfriamiento, preparación de R, vida, daño, curación, escudo, mejoras/reducciones, algunos controles, cambio de eco, pociones, espera y retirada. No es el motor completo del 2D: pasivas, formas, efectos especiales, afinidades y balance quedan pendientes; los efectos no soportados se indican en el log. La arena no afecta a la partida.

Comprobación de navegador: dos y cuatro GLB cargados, resolución de ronda 1v1 y 2v2, segundo eco y elección de objetivo, sin excepciones detectadas. Animaciones de habilidad y entornos de combate definitivos pendientes.