# stock-pyme

Aplicacion web responsiva de control de inventario para pequenas y medianas empresas. El repositorio contiene el frontend en `frontend/` y la API Django en `backend/`.

## Despliegue del backend en Render

El archivo `render.yaml` define solo el servicio web de la API. No crea una base de datos ni activa un servicio de correo. Para desplegar:

1. Sube el repositorio a GitHub y crea un Blueprint en Render seleccionando ese repositorio y su `render.yaml`.
2. Completa los valores marcados como `sync: false` en la configuracion del servicio. `SECRET_KEY` se genera desde el Blueprint y `DEBUG` queda desactivado. Render incorpora su hostname mediante `RENDER_EXTERNAL_HOSTNAME`; agrega dominios propios en `ALLOWED_HOSTS` separados por comas si los necesitas.
3. Crea o selecciona una PostgreSQL de Render por separado y copia su URL de conexión a `DATABASE_URL` en el servicio web. No se provisiona ninguna base automáticamente con este Blueprint, así que puedes elegir el plan y controlar ese costo. Si ambos servicios están en la misma región, usa la URL privada/interna de PostgreSQL; la URL externa se reserva para conexiones desde fuera de Render.
4. Configura `CORS_ALLOWED_ORIGINS` con el origen público exacto del frontend y `CSRF_TRUSTED_ORIGINS` con sus orígenes completos, incluido `https://`. Configura también `FRONTEND_URL` con la URL pública usada en enlaces de invitación. Si frontend y API están en dominios distintos, no omitas CORS.
5. Render construye desde `backend/` con `./build.sh` (instala dependencias, recopila estáticos y ejecuta migraciones) e inicia con Gunicorn. El health check es `GET /api/health/`, devuelve `{"status":"ok"}` y no consulta la base de datos.

### Variables de entorno

- `SECRET_KEY`: la genera Render desde el Blueprint; no la compartas ni la guardes en el repositorio.
- `DEBUG`: `false` en Render. En producción se habilitan cookies seguras y redirección HTTPS por defecto.
- `DATABASE_URL`: URL PostgreSQL seleccionada por ti; tiene prioridad sobre `DB_*`. En producción se requiere SSL.
- `ALLOWED_HOSTS`: lista CSV opcional de dominios adicionales. Render agrega automáticamente `RENDER_EXTERNAL_HOSTNAME`.
- `CORS_ALLOWED_ORIGINS`: lista CSV de orígenes autorizados del navegador.
- `CSRF_TRUSTED_ORIGINS`: lista CSV de orígenes confiables, incluyendo esquema, por ejemplo `https://app.example.com`.
- `FRONTEND_URL`: origen del frontend para enlaces de invitación.
- `SMTP_BACKEND`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_USE_TLS`, `SMTP_USE_SSL`, `SMTP_TIMEOUT` y `DEFAULT_FROM_EMAIL`: opcionales; se conservan los nombres y el ajuste `MAILERS` que usa el proyecto. Configúralos solo si habilitas correo saliente.
- `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST` y `DB_PORT`: fallback para desarrollo local cuando `DATABASE_URL` no está definido.
- `SESSION_COOKIE_SECURE`, `CSRF_COOKIE_SECURE` y `SECURE_SSL_REDIRECT`: opcionales para ajustar el comportamiento por defecto, que depende de `DEBUG`.

El frontend no se despliega desde este servicio; se despliega aparte y su URL debe coincidir con `CORS_ALLOWED_ORIGINS`, `CSRF_TRUSTED_ORIGINS` y `FRONTEND_URL` cuando corresponda. En una instalación local, copia `backend/.env.example` a `backend/.env` y completa la configuración local sin incluir secretos en Git.
