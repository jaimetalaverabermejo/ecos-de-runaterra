# Manifiesto de extracción v2

Ejecutar `python scripts/prepare_pack.py INPUT.json OUTPUT`. Dependencia: Pillow. Usar carpeta de salida nueva. El input contiene `championId`, `artOrigin` (`new-native` o `reconstructed`, solo tras inspeccionar el arte), `source` opcional, las cuatro piezas obligatorias y `forms` opcional. Nunca etiquetar un upscale antiguo como reconstrucción.

Ejemplo estructural: completar los DOCE frames en orden abajo, arriba, izquierda, derecha; cada fila paso A, idle, paso B. Las cajas aquí son ilustrativas, no reutilizables.

```json
{
  "championId": "champion-id",
  "artOrigin": "reconstructed",
  "source": "new-art.png",
  "overworld": {
    "max_width": 80,
    "max_height": 80,
    "foot_y": 88,
    "frames": [{"box": [0, 0, 96, 96], "pivot": [40, 80]}]
  },
  "portrait": {"source": "portrait-new.png", "box": [0, 0, 160, 160]},
  "battle-front": {"source": "front-new.png", "box": [0, 0, 320, 320]},
  "battle-back": {"source": "back-new.png", "box": [0, 0, 320, 320]},
  "forms": []
}
```

Cada forma debe incluir `formId`, `artOrigin`, sus cuatro piezas y sus propias fuentes; no hereda source global. No duplicar IDs. Puede usar source a nivel de forma o por recorte. Rutas relativas al input, absolutas permitidas.

- `box`: [left,top,right,bottom], límites exclusivos sobre original. Tras recorte se ajusta al bbox alfa.
- `pivot`: apoyo [x,y] sobre bbox ajustado, NO caja original; se lleva a [48,foot_y]. Usar apoyo de pies inspeccionado para los 12 frames. `foot_y` común por variante, entre8 y88; reducirlo si cola u otro accesorio cae bajo los pies.
- Sin pivot se usa base visible y `body_x` (fracción horizontal, defecto0.5), limitado a área segura; el informe registra desplazamientos. No afirmar pies alineados sin comprobarlo visualmente.
- `max_width/max_height`: defecto80/80; ajustar tamaño relativo por campeón, no normalizar todos los cuerpos. Nunca se amplían fuentes pequeñas.
- `alpha_threshold`: defecto128, produce alfa0/255; no elimina fondo opaco. Revisar detalles después.
- `keep_polygon`: máscara opcional de puntos [x,y] relativos a caja ORIGINAL antes de ajustar alfa, para excluir piezas vecinas sin eliminar accesorios propios.
- `battle-front.scale`, `battle-back.scale`: opcionales, mayores que0 y como máximo1. Por defecto factor común para ambas dentro de296×296. Portrait encaja en144×152. Todo resize técnico usa NEAREST.

Salida: `public/assets/champions/<id>/` y subcarpetas forms, `<id>-assets.zip`, `manifest.json`, `<id>-review/` con guías, GIF y registros por variante. Manifest final contiene championId y assets con file/width/height/alpha; las rutas son relativas a la carpeta del campeón. El ZIP incluye manifest.json y solo los PNG enumerados con rutas completas public/assets/champions/.... Se valida cada PNG guardado: RGBA, dimensiones exactas, transparencia real, alfa binario, contenido no vacío y 12 celdas con contenido. Esto no prueba calidad artística ni ausencia de blur ya existente en el origen.
