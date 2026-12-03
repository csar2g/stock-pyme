# Instrucciones generales del proyecto

## Contexto
Aplicación web SaaS multitenant. Frontend en React con JavaScript; backend en Python con Django y Django REST Framework; PostgreSQL como base de datos. La comunicación se realiza mediante API REST. La autenticación usa JWT (por ejemplo, SimpleJWT) si el proyecto ya la tiene configurada.

## Reglas obligatorias
- Antes de modificar, inspecciona la estructura, dependencias, convenciones y código existente. No inventes archivos, modelos, rutas, nombres de apps ni contratos de API.
- Conserva JavaScript; no conviertas archivos a TypeScript.
- Respeta la arquitectura existente. Evita reescrituras amplias cuando un cambio localizado sea suficiente.
- Explica brevemente qué cambiarás, implementa y después resume archivos modificados, decisiones y pruebas ejecutadas.
- No declares una tarea terminada si no ejecutaste las pruebas pertinentes o si quedan verificaciones pendientes.
- No agregues dependencias sin justificar su necesidad y compatibilidad.
- No guardes secretos en el repositorio. Usa variables de entorno y actualiza `.env.example` sin valores reales.
- Maneja errores y estados de carga en la interfaz. Valida datos tanto en frontend como en backend.
- Mantén accesibilidad básica, diseño adaptable y componentes reutilizables.

## Multitenencia y seguridad
- Toda operación de negocio debe ejecutarse dentro del contexto del tenant autenticado.
- El tenant se obtiene de una relación confiable del usuario autenticado o de un mecanismo validado en servidor. Nunca confíes en un `tenant_id`, `business_id` o `organization_id` enviado por el cliente sin comprobar pertenencia y permisos.
- Filtra consultas por tenant en el backend; no dependas de ocultar registros en React.
- Evita fugas entre tenants en listados, detalles, búsquedas, reportes, exportaciones, archivos, tareas asíncronas y endpoints anidados.
- Comprueba autorización en cada endpoint: autenticación no equivale a autorización.
- Aplica denegación por defecto. Un usuario no debe acceder a otro tenant modificando IDs en la URL o el cuerpo.
- Define explícitamente qué recursos son globales y cuáles pertenecen a un tenant.
- Evita consultas sin filtro de tenant y relaciones que permitan asociar objetos de distintos tenants.
- No expongas secretos, tokens, contraseñas ni datos personales en logs o respuestas.

## Django / PostgreSQL
- Usa ORM y migraciones de Django; no edites manualmente el esquema en producción.
- Usa `transaction.atomic()` cuando una operación requiera consistencia entre varios cambios.
- Define restricciones e índices útiles en base de datos, además de validaciones de aplicación.
- Usa serializers para validar entrada/salida y permisos/querysets para limitar acceso.
- Evita `raw()` y SQL manual salvo necesidad demostrada y parametrización segura.
- No desactives CSRF/CORS ni relaj es permisos para “hacer que funcione”.

## React
- Centraliza la comunicación HTTP y el tratamiento de errores según el patrón existente.
- No almacenes secretos en el frontend. Si se usan tokens, sigue el mecanismo seguro ya adoptado y documenta riesgos de almacenamiento.
- Protege rutas para experiencia de usuario, pero recuerda que la seguridad real debe estar en el backend.
- No dupliques reglas de negocio críticas únicamente en componentes.

## Entrega
- Incluye pruebas para permisos, aislamiento entre tenants y casos negativos.
- Indica comandos exactos para ejecutar pruebas y migraciones cuando corresponda.
- Si falta una decisión de negocio que afecte seguridad o datos, pregunta antes de asumirla.
