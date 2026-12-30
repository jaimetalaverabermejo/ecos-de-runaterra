# V11 · Menús, ecos y objetos

Construir: `node prototype-3d/explore/v11/build.mjs Ecos_de_Runaterra_V11_Menus.html`. Se apoya en V10/V9 y las fuentes de la revisión 2D 91dceb331e143c9e6444f605337bbba4d63fbbe1. El caché local de recursos no se versiona; el constructor recupera exclusivamente las rutas y modelos originales del repositorio. Diez GLB existentes van integrados, los demás se recuperan del repositorio al acercarse. Si un modelo no carga, su marcador original permanece visible e interactivo; no se elimina un NPC por no haber cargado su apariencia. Sin cambios en main ni en geometría, recorrido o narrativa.

Atlas integrado, menú translúcido, diálogos inferiores, ficha estática 3D para cinco ecos de prueba; 78 objetos y 63 recetas de datos originales, con 74 fichas con icono y cuatro sin icono asignado en 2D. Las cantidades, equipo y estadísticas siguen siendo ilustrativos; combate, fabricación y progresión no migrados. El menú guarda el estado local de exploración como V10.

Verificado en Edge: visor 3D Kennen; catálogo, recetas, navegación interna del atlas y retorno; carga real de Mel en Placidium y Teemo en Bandle. Los seis módulos y scripts pasan comprobación de sintaxis. No se ha recorrido cada región ni probado un mando físico.
