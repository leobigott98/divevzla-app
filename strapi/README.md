# Catálogo editorial de Dive Vzla

Strapi administra los destinos y sus sitios de buceo. Cada sitio se vincula a un destino y conserva un slug estable para poder referenciarlo desde la bitácora. Una vez publicado, conserva ese slug aunque se edite el nombre o se despublique la ficha.

## Desarrollo local

1. Ejecuta `npm install` en este directorio y copia `.env.example` a `.env`.
2. Genera secretos distintos para cada variable y cuatro claves separadas por comas para `APP_KEYS`. Por ejemplo, ejecuta `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` una vez por secreto.
3. Ejecuta `npm run develop` aquí y completa el alta del administrador local en `http://127.0.0.1:1337/admin`. La instalación local usa SQLite. Para un despliegue con PostgreSQL, configura `DATABASE_URL` y un almacenamiento persistente para los medios que suba el equipo.
4. Crea un token temporal con permisos de lectura y creación para ambas colecciones. Desde la raíz de Dive Vzla, ejecuta `node strapi/import-catalog.mjs` con `STRAPI_URL` y `STRAPI_IMPORT_TOKEN` en el entorno. La importación crea borradores y conserva registros existentes con el mismo slug.
5. Publica los destinos y luego sus sitios desde Content Manager. En la web, configura `STRAPI_URL` y `STRAPI_CATALOG_TOKEN` con un token que tenga permiso de lectura para ambas colecciones. Las fichas importadas sirven las fotos iniciales desde la web. Si el editor sube una foto en Strapi, esa imagen tiene prioridad y puede actualizar su crédito y fuente.

Mientras `STRAPI_URL` está vacío, Next.js usa el catálogo inicial incluido con la app. Las coordenadas de los destinos representan zonas de referencia. Las fichas enumeran por separado los puntos de inmersión georreferenciados y enlazan las fuentes.
