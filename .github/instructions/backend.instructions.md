---
applyTo: "backend/**/*.py"
---

# Reglas para backend
- Usar Django y DRF según las versiones instaladas.
- Filtrar querysets por tenant en servidor y validar pertenencia de cada objeto relacionado.
- Aplicar autenticación y autorización en cada endpoint privado.
- Validar entradas con serializers y proteger campos sensibles.
- Añadir pruebas negativas de acceso cruzado entre tenants.
- Crear migraciones con Django; no editar el esquema manualmente.
