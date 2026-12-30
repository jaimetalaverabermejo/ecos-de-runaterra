# Jonia · Islas exteriores V21

La entrada es el HTML jugable V20 con los edificios de servicio de V19 y Bandle de V20. Desde la raíz de la rama 3D con Python 3.10+ y Node se ejecutan estos comandos.

```sh
python3 prototype-3d/explore/v21/build.py Ecos_de_Runaterra_V20.html Ecos_de_Runaterra_V21.html
node --experimental-vm-modules prototype-3d/explore/v21/test.cjs Ecos_de_Runaterra_V21.html
node prototype-3d/runaterra-graphics/validate-map.mjs
```

El constructor adapta la arquitectura de runaterra-graphics a las huellas existentes. Solo forest y outer instalan islandCraft. El acceso inicial de prueba está en JO15. La iluminación, el movimiento, las colisiones y los destinos siguen usando los datos de V20.

El test enlaza los módulos y comprueba suelos de puentes, alturas de escaleras, accesos a servicios e interiores de JO09 a JO21. El control de imagen WebGL y FPS requiere un navegador con WebGL 2.
