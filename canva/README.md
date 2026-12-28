# Tinta 0.4.1 · Canva Design Editor

Descomprime el paquete. En https://www.canva.com/developers/ crea una app de prueba, activa Design Editor y configura permisos de lectura y escritura de contenido y recursos privados (canva:design:content:read, canva:design:content:write, canva:asset:private:read y canva:asset:private:write). En la opción para cargar el paquete JavaScript, selecciona app.js y abre Preview. No hace falta publicarla en el marketplace.

Selecciona una imagen, pulsa Leer selección, elige una separación y una tinta. Aplica trama o sólido y pulsa Insertar plancha en Canva. Repite para las demás tintas. Conserva el original. Se lee el recurso original de la imagen, no el diseño compuesto ni los recortes o filtros del editor. Máximo 16 megapíxeles. La escala en la página de Canva puede variar. Para imprimir a escala utiliza la salida de escritorio.

La app descarga el recurso desde Canva al leerlo y sube a Canva cada positivo insertado como PNG. No incluye servidor propio. Necesita conexión y cuenta de Canva. Prueba experimental en Chromium con API simulada. Pendiente de verificar en el editor real.
Crear una página por tinta agrega todos los positivos a una misma escala. La función de lote se probó con la API simulada.
