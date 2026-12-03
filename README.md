# StockPyME - Catálogo e Inventario Digital para PyME
 
Aplicación web para que un negocio pequeño administre su catálogo de productos, existencias, pedidos y movimientos de inventario, con acceso por roles.
 
- **Backend:** Django + Django REST Framework + JWT
- **Frontend:** React 18 + JavaScript (JSX) + Vite
 
## Pantallas
 
| Pantalla | Ruta | Quién la ve |
|---|---|---|
| Inicio de sesión | `/login` | Todos |
| Definir contraseña (desde la invitación) | `/definir-contrasena` | Quien recibe el correo |
| Panel principal | `/` | Todos |
| Catálogo | `/catalogo` | Todos (solo administrador y almacén modifican) |
| Inventario | `/inventario` | Todos (solo administrador y almacén modifican) |
| Pedidos | `/pedidos` | Administrador y vendedor |
| Movimientos | `/movimientos` | Administrador y almacén |
| Usuarios | `/usuarios` | Solo administrador |

 
## Requisitos
 
- Python 3.14 o superior
- Node.js 18 o superior

 
## Roles y permisos
 
| Recurso | Administrador | Vendedor | Almacén |
|---|:---:|:---:|:---:|
| Panel, catálogo e inventario (consultar) | ✅ | ✅ | ✅ |
| Crear/editar productos, categorías y existencias | ✅ | ❌ | ✅ |
| Pedidos | ✅ | ✅ | ❌ |
| Movimientos (consultar y registrar) | ✅ | ❌ | ✅ |
| Gestión de usuarios | ✅ | ❌ | ❌ |

 ## Qué falta por construir
 - **Dada de alta de usuarios.** Hay opcion para dar de alta usuarios dentro de tu sistema pero todavia no esta implementada la funcion para enviar el correo de invitacion. 
