---
applyTo: "frontend/**/*.{js,jsx}"
---

# Reglas para frontend
- Mantener JavaScript/JSX; no introducir TypeScript.
- Respetar la estructura y convenciones del frontend existente.
- Centralizar la API y el manejo de errores.
- No confiar en el frontend para autorización ni aislamiento de tenants.
- No almacenar secretos en el bundle ni en variables VITE_.
- Probar estados de carga, error, vacío y permisos insuficientes.
