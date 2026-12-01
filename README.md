# Bomberos Voluntarios de Timbúes

Sitio institucional de Cuartelia, migrado desde el prototipo v4. Astro genera HTML estático.

## Desarrollo
Node 22. Ejecutar `npm ci`, `npm run dev`, `npm run check`, `npm run build` y `npm test`.

## Publicaciones
Crear Markdown en `src/content/novedades/`. El ejemplo es una plantilla. Indicar `draft: false` para publicar y `feature: true` para destacar en inicio. Las fotos se colocan en `public/assets/images/` y se referencian sin barra inicial en image.path, con texto alternativo. Para una asamblea indicar assemblyDate con fecha, hora y offset -03:00 y assemblyStatus. La convocatoria más reciente reemplaza la anterior; una cancelación quita la convocatoria destacada. La selección de próximas asambleas se calcula al compilar; reconstruir al vencer una fecha.

## GitHub Pages
Configurar Settings → Pages → GitHub Actions. Publicación manual hasta aprobar contenido; CI en PR y main. Tras autorización, agregar push a main al workflow de publicación. No se requiere .nojekyll. Confirmar que el plan permite Pages desde repositorios privados. No cambiar visibilidad sin aprobación.

Antes de publicar: validar contactos, autoridades, historia, misión, documentación y servicios; retirar aviso de prototipo y noindex. No hay pagos ni backend.
