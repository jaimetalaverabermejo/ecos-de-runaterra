# Jonia y notas de campo · V22

Con Python 3 y Node 24, desde la raíz de la rama 3D y con el HTML autónomo V21 disponible localmente

```sh
python3 prototype-3d/explore/v22/build.py Ecos_de_Runaterra_V21.html Ecos_de_Runaterra_V22.html
node --experimental-vm-modules prototype-3d/explore/v22/test.cjs Ecos_de_Runaterra_V22.html
node prototype-3d/runaterra-graphics/validate-map.mjs
```

La versión abre el Santuario del Espíritu. La salida devuelve al exterior de JO20. Los tres módulos de Jonia comparten arquitectura interior, texturas y recorte de muros. Los planos sagrados mantienen accesos y sustituyen tabiques por columnas con colisión.

El botón Notas o la tecla N abre el cuaderno durante la exploración. El selector usa las mallas visibles, la cámara y las coordenadas del mundo. En interiores las coordenadas son locales a la sala. El modo Suelo ayuda a seleccionar a través de la vegetación. La imagen JPEG incluye una marca. La identificación por instancia sirve dentro de la versión y puede cambiar si se regenera la geometría.

Exportar JSON genera un documento con versión y notas. HTML con notas genera una copia del juego con los registros en el elemento field-data. El archivo original permanece intacto. Si el almacenamiento local se llena, el cuaderno avisa para exportar antes de salir.

Las pruebas de módulos, geometría, accesos y exportación no miden el rendimiento de WebGL.
