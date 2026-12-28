# Tinta · beta 0.4.1

Separación de colores para serigrafía en navegador, Photoshop y Canva.

**[Instalar en Photoshop · Windows y macOS](https://github.com/abarza/tinta/releases/download/v0.4.1/Tinta-Photoshop-v0.4.1.ccx)** · **[Descargar para el navegador](https://github.com/abarza/tinta/releases/download/v0.4.1/Tinta-Web-v0.4.1.html)**

### Photoshop 27 o posterior

1. Guarda el trabajo y cierra Photoshop. Abre Creative Cloud de escritorio.
2. Haz doble clic en el archivo CCX. Si aparece un aviso de confianza, comprueba que descargaste Tinta de este repositorio y confirma la instalación.
3. Abre Photoshop y busca Tinta en el menú Plugins. Prueba con una copia RGB de 8 bits.

Si el equipo no reconoce el CCX, descarga el HTML y ábrelo con Chrome o Edge. También puedes usar cualquiera de los ZIP de escritorio de la [versión beta](https://github.com/abarza/tinta/releases/tag/v0.4.1). Descomprime y abre Tinta.html sin conexión.

El instalador es experimental. El panel se prueba automáticamente con una API simulada y queda pendiente comprobarlo en Photoshop real.

En Fotorealismo puedes ajustar la base en sombras entre 0 % (según luminosidad) y 100 % (cobertura de la silueta). Vuelve a generar la separación tras cambiarla. Simular tintas muestra una aproximación en tono continuo sobre la prenda. Ángulos CMYK fija base 23°, C 15°, M 75°, Y 0° y K 45°.

[Enviar comentarios de la prueba](https://github.com/abarza/tinta/issues/new/choose). Evita publicar archivos de clientes.

## Prueba rápida

1. Pulsa Carta de prueba. Aparecerán cuatro tintas. Selecciona una y comprueba que la cobertura disminuye en la mitad inferior.
2. Abre un PNG transparente o JPG. Límite de 16 megapíxeles. Empieza con imágenes pequeñas. El procesamiento es síncrono y puede demorar.
3. Si el fondo es uniforme, elige Solo bordes conectados. La muestra se toma de la esquina superior izquierda. El método global también borra zonas internas. Restaurar vuelve al original cargado.
4. Elige un número de tintas y pulsa Separar tintas. Para fijar los colores, edita los HEX y pulsa Usar estos colores. Generar separación reemplaza las planchas en memoria. Guarda antes de cambiar de proceso.
5. Selecciona una tinta. Ajusta niveles y curva, o fusiona por máxima cobertura. Deshacer revierte solo el último ajuste o fusión.
6. Ajusta DPI, LPI y ángulo. Vuelve a pulsar Positivo tramado para refrescar la vista tras editar campos. +30° rota por tinta. Interlock desplaza las tramas alternas según X e Y, inicialmente media celda. Para una tinta plana prueba Positivo sólido. Eliminar tramas recupera el tono continuo.
7. Guías + nombre agrega margen y cuatro cruces. Identifica la tinta por número y HEX. El nombre admite 18 caracteres alfanuméricos y espacios. Los textos se recortan en imágenes muy estrechas.
8. Exporta la activa o todas. El navegador puede pedir permiso para varias descargas. Imprime al 100 %, sin ajustar a página. El DPI modifica el tamaño físico sin remuestrear. Revisa a tamaño real, ya que la miniatura puede mostrar muaré. El PDF contiene una imagen de 8 bits por plancha.

## Cargar desde el código fuente (solo desarrollo)

Usa Adobe UXP Developer Tool, Add Plugin, elige plugin/manifest.json y pulsa Load con Photoshop abierto. Trabaja en una copia RGB de 8 bits. Duplicar archivo en Photoshop duplica el documento. Preparar capas lee el compuesto visible. Crear capas en PS agrega una capa de color por máscara continua al documento preparado. Eliminar capas creadas solo apunta a las creadas por esta sesión y puede borrar ediciones hechas en ellas. Eliminar canales del panel limpia únicamente la memoria de Tinta. Las carpetas elegidas duran hasta restablecer rutas o cerrar el panel. La aplicación Adobe tiene sus propios requisitos de cuenta.

## Diferencias y validación pendiente

- El PSD con canales genera un compuesto RGB sobre blanco más canales adicionales con información de tinta directa. No conserva las capas originales ni aplica tramas o marcas. Comprobar en Photoshop los colores, la polaridad y el tipo de canal. No reemplaces el original.
- Spot usa agrupación RGB sobre una muestra y asignación al color más cercano. Automático estima entre 1 y 8 tintas. Puede omitir detalles pequeños. Los fondos, bases y escalas son aproximaciones. Las bases usan la opacidad, por lo que una imagen opaca genera un rectángulo completo. Multifondo agrega una base. Círculo cromático clasifica en ocho tonos y tres neutros, con una rueda de muestras que cambia el primer HEX.
- Fotorealismo es una separación CMYK matemática con base según brillo máximo. No hay perfil de imprenta, compensación de ganancia de punto ni calibración de malla. No se ha demostrado equivalencia con separaciones comerciales. Pantalla y producción requieren pruebas distintas.
- La versión web admite PNG y JPG. Duplicar genera un PSD acoplado. No interactúa con Photoshop. El panel UXP no se ha ejecutado en Photoshop. La interfaz está en español.
- Pruebas locales con DOM simulado, 14 modos, seis puntos, ajuste, fusión, fondos, restauración y exportaciones. El ejemplo incluye una carta de 640 × 400, cuatro canales adicionales en PSD y su primera plancha con marcas a 300 DPI. PNG, PDF y TIFF dieron píxeles idénticos. Prueba básica en Chromium. Sin impresión de prueba.

## Privacidad

El manifiesto solicita acceso a archivos por selección. No incluye red, portapapeles, analítica, cuentas, servicios ni actualizador. La herramienta no guarda las sesiones. Guarda los resultados antes de cerrar.

## Cambios de 0.4

- Preparar copia con capas duplica el documento activo, lee el compuesto y crea una capa por tinta sobre la copia. Comprueba la copia antes de editar o guardar. Si Photoshop interrumpe el proceso, la copia puede quedar a medio preparar.
- Fotorealismo permite ajustar la base entre 0 y 100 % y retraerla de 0 a 8 píxeles. La retracción usa un filtro mínimo cuadrado. Puede borrar detalles delgados. Empieza por 0 px.
- Negro controla la fracción del negro común extraída a K. El límite de tinta reduce CMY proporcionalmente y conserva K. Excluye la base. El valor inicial de 300 % es experimental. Vuelve a generar la separación al cambiar los parámetros.
- PSD de positivos exporta las máscaras finales sobre un compuesto blanco. En Photoshop revisa Canales aunque la imagen se vea en blanco. PNG, TIFF y PDF son alternativas para imprimir una plancha individual.

## Desarrollo y pruebas

Desde la raíz del repositorio, ejecuta `node build.cjs` para producir el HTML autónomo. Usa Node 20 o superior y `npm test` para verificar el motor, el controlador de interfaz y el adaptador de Photoshop con objetos simulados. Con Pillow y PyMuPDF instalados, ejecuta `cd build` y luego `python ../tests/check.py` para comparar el primer canal del PSD de positivos con los píxeles de PNG, TIFF y PDF. La carpeta build se regenera y queda fuera de Git.

Pendiente antes de producción en Windows y macOS: cargar el panel en Photoshop, verificar con un PSD transparente y otro acoplado, revisar el tipo de tinta directa, medir la impresión y comparar registro y ganancia de punto con una prueba física.

## Canva y versiones

La privacidad local descrita arriba corresponde a Photoshop y HTML. Canva necesita conexión y la plancha se sube a la cuenta al pulsar Insertar. El ZIP de Canva incluye instrucciones y app.js. No admite exportación PSD ni capas de Photoshop.

Para construir las tres versiones desde las fuentes, usa Node 24 y Python 3. Ejecuta npm ci --prefix canva --ignore-scripts, npm test, npm run build --prefix canva y python release.py v0.4.1. El directorio build/release contiene los paquetes. En GitHub, enviar el tag v0.4.1 activa .github/workflows/release.yml. El flujo publica una versión preliminar tras las pruebas. La publicación en GitHub no registra la app en Canva.
