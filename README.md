# Tinta · beta 0.4

Separación de color y preparación de positivos para serigrafía. El motor trabaja con tintas planas, bases para prendas oscuras y separaciones CMYK.

**Estado de publicación** · La guía está disponible. La carga del código y los paquetes de la beta está pendiente.

## Prueba rápida en el taller

Si ya tienes el paquete de escritorio, descomprímelo en un computador y abre `Tinta.html` con Chrome o Edge. La versión de navegador funciona sin conexión.

1. Pulsa **Carta de prueba**. Deberías ver cuatro tintas.
2. Selecciona una tinta, pulsa **Positivo tramado** y exporta la plancha activa. Amplía el PNG para revisar los puntos.
3. Prueba una copia de un PNG o JPG de hasta 16 megapíxeles. Para colores planos usa **Separar tintas**. Para ilustraciones con sombras elige **Fotorealismo**, ajusta **Base en sombras** al 50 % y pulsa **Generar separación**.
4. Compara **Original**, **Simular tintas** y **Plancha**. La simulación es orientativa. Antes de grabar una matriz, imprime al 100 % y comprueba tamaño, registro y detalles finos.

## Photoshop y Canva

El panel UXP para Photoshop 27 o posterior sigue pendiente de prueba en el programa real. Usa una copia RGB de 8 bits. En Adobe UXP Developer Tool elige **Add Plugin**, selecciona `plugin/manifest.json` y pulsa **Load**. En el panel Tinta elige **Preparar copia con capas**. Al abrir un PSD de positivos, revisa las planchas en Canales.

La app de Canva requiere conexión. Lee la imagen seleccionada y sube a Canva los positivos que insertas. La creación de páginas en lote de la versión 0.4 se ha probado con una API simulada.

## Enviar comentarios

Abre un [informe de prueba](https://github.com/abarza/tinta/issues/new). Incluye el sistema operativo, la versión de Photoshop o del navegador, los pasos, el resultado esperado y lo que ocurrió. Este repositorio es público. Evita incluir datos privados o diseños de clientes.
