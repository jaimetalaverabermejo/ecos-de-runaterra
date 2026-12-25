# Desarrollo 3D de Ecos de Runaterra

- La rama `feature/3d-development` y este directorio son las fuentes de referencia del prototipo 3D. Antes de trabajar en cualquier conversación futura, recuperar el último commit de esta rama. No tomar los HTML históricos exportados como base.
- `rice-detail.mjs` es la versión aprobada de JO04 Arrozales: conservar sus siete bancales, cinco puentes, casa, sauce rosa, agua/cultivos/hojas animados, colisiones y superficies de salto. `game.mjs` conecta JO04 con el Placidium y contiene el movimiento del protagonista. `basilich.mjs` y `bandle.mjs` son las otras escenas.
- Los GLB finales de los modelos nuevos están en `assets/characters/`; preservar las demás versiones y modelos previos. La versión activa del protagonista se encuentra en `protagonista.glb`. No sustituirla por el viajero antiguo. El guardia y Ryze son recursos pendientes de integrar en las patrullas.
- Actualizar los archivos fuente al terminar cada cambio, probar en un servidor HTTP y comprobar acceso, colisiones y rendimiento. Guardar y verificar el commit en esta rama antes de dar por terminada una entrega.
- Mantener la versión estable 2D en `main` sin cambios. No fusionar, desplegar ni sustituir la demo publicada sin petición expresa.
