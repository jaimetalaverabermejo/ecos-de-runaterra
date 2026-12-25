# Ecos de Runaterra · desarrollo 3D

Base canónica recuperada del código de la demo privada, revisión de 23 de diciembre de 2026 (fuente 2be9d3d4c980e174b9f7ea1892e80e3efc81d2ed).
La rama feature/3d-development es independiente del juego 2D: no fusionar en main ni activar su despliegue.

## Ejecutar
Desde este directorio, `python3 -m http.server 8080`. Abrir http://localhost:8080/ (no file://).
El selector de zonas permite visitar Placidium, arrozales JO04, Basilich y Claro del Portal.
El mapa correcto de arrozales está en rice-detail.mjs (terrazas, cinco puentes, agua y cultivos animados, sauce rosa y superficies de salto). El HTML antiguo no es fuente de verdad.

## Personajes
Los personajes anteriores se conservan en assets (Viego, Veigar, Lulu, Tristana, Blitzcrank, Poppy y el viajero previo). Los tres nuevos GLB independientes están en assets/characters/:
- protagonista.glb: Fuerte, versión muscular revisada y usada en Placidium v12; conectado a la animación procedural de esa versión.
- guardia-basilich.glb: V8, facciones angulosas aprobadas.
- ryze.glb: última versión del modelo.
Guardia y Ryze quedan disponibles como recursos; su incorporación a las patrullas de cada región se hará con rig y rutas validados. No se modifican las rutas del resto de personajes.
El prototipo conserva el estado de la demo; las mejoras gráficas probadas sobre el mapa antiguo no se aplican aquí.

## Flujo de trabajo
Leer este README antes de modificar mapas y personajes. Trabajar desde la rama feature/3d-development, mantener archivos fuente editables, probar en HTTP y confirmar cambios en Git. No reutilizar HTML exportados antiguos de la biblioteca como base.
