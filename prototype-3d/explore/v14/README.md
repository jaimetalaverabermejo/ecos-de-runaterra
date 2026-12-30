# V14 · Escalas, registro y campo abierto

Construcción: `node prototype-3d/explore/v14/build.mjs Ecos_de_Runaterra_V14.html`. Opcionalmente se puede pasar el HTML V13 como siguiente argumento.

- Respeta las escalas de los NPC ya establecidas en el juego. Ivern (2,55) es la mayor referencia en la tabla existente; se reserva margen para tamaños futuros, sin añadir modelos. 
- La ficha de equipo conserva estadísticas, experiencia y objetos. El registro muestra una descripción pendiente y ubicaciones de encuentros de NPC ya presentes, no zonas de captura confirmadas.
- Combate en formación diagonal, con mayor separación. Oculta NPC de exploración, usa exterior del mapa incluso si se abre la prueba desde interiores y restaura la escena anterior. Busca suelo continuo y comprueba visibilidad por rayos; si no encuentra espacio apto, bloquea las acciones.
- Rivales sin reservas ocultas: un rival inicial en individual, dos en doble. Las reservas del jugador siguen disponibles. Mantiene el motor de prueba V12; no integra encuentros narrativos.
