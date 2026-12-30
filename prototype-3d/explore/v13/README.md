# V13 · Ficha de ecos y combate sobre el mundo

Construir: `node prototype-3d/explore/v13/build.mjs Ecos_de_Runaterra_V13_Campo.html`. Opcionalmente, indicar la V12 como tercer argumento de Node. Conserva V12, coloca ficha de equipo/registro en tres columnas, modelo animado de mayor tamaño, estadísticas, vida, experiencia y tres ranuras de objetos visibles sin desplazamiento en escritorio. Las ranuras y experiencia siguen siendo de prueba.

Combate: se reutilizan escena, suelo, iluminación y renderer de exploración, incluso la escena detallada de los arrozales. Busca una formación con suelo válido, coloca aliados en primer plano izquierdo y rivales al fondo derecho; HUD superpuesto sin desenfoque. No altera la posición de exploración. El combate sigue siendo de práctica e independiente de la campaña. Si falta espacio, pide desplazarse a un lugar abierto. No se garantiza encuadre perfecto en interiores o geometrías estrechas. Se conserva motor V12 y sus limitaciones.

Pruebas: captura de ficha y 1v1/2v2 en Navori; cuatro modelos cargados sobre escena real, sin errores de carga. No se han recorrido todas las regiones.