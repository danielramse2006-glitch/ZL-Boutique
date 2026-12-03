# ZL Boutique

Boceto navegable de una tienda estática para presentar al cliente. Funciona con HTML, CSS y JavaScript en el navegador.

## Vista local

Extrae el ZIP y abre `index.html`. Mantén la carpeta `images/` junto a los archivos HTML, CSS y JavaScript.

## Publicar en GitHub Pages

1. Crea o abre el repositorio.
2. Sube el contenido extraído a la raíz del repositorio. Debes ver `index.html` al mismo nivel que `styles.css`, `app.js`, `catalogo.js` y `images/`.
3. En **Settings → Pages**, elige **Deploy from a branch**.
4. Selecciona la rama **main** (o la rama a la que subiste los archivos) y la carpeta **/(root)**. Guarda.
5. Abre el enlace que aparece en **Settings → Pages** tras completarse la publicación.

[Guía oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Catálogo y pedidos

- `catalogo.js` controla los artículos, sus categorías, las fotos y qué aparece en Novedades. Para publicar un precio confirmado, agrega un campo numérico `price` en pesos mexicanos al artículo.
- Los precios y la disponibilidad actuales son por consultar. Las seis fichas de Novedades y las portadas de categorías usan imágenes ilustrativas de la maqueta aprobada. Las fichas de gorras y accesorios y la vista de sucursales usan fotos compartidas por el usuario.
- El carrito y los favoritos se guardan localmente en el navegador. El checkout abre WhatsApp al 844 492 6769 con los artículos, cantidades, talla o modelo opcional y la forma de entrega. Para envío nacional solicita el código postal.
- El mensaje se envía cuando el visitante lo confirma en WhatsApp. Las cuentas, los pagos y el inventario se gestionan fuera del boceto.

