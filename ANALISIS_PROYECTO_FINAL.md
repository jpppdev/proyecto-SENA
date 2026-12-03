# Análisis del proyecto final — Restaurante Aurum

## Actualización para la sustentación

Los 24 apartados que siguen registran la revisión inicial. Este cuadro sustituye sus afirmaciones sobre los nueve hallazgos corregidos.

| Hallazgo inicial | Estado actualizado | Evidencia |
| --- | --- | --- |
| Permisos del backend | La API carga los permisos efectivos desde PostgreSQL y exige la acción correspondiente. Las rutas de permisos requieren administrador y el perfil propio conserva su acceso. | [Guardias del servidor](backend/src/middlewares/permission.middleware.js) · [Rutas](backend/src/app.js) |
| Contraseñas en texto plano | El arranque convierte las credenciales heredadas de la tabla operativa a bcrypt. El login solo compara hashes. Una instalación nueva puede crear su administrador mediante variables de entorno, y el servidor requiere un secreto JWT configurado. | [Inicializador](backend/src/config/initDatabase.js) · [Login](backend/src/features/auth/auth.service.js) |
| Importe de cobro | Los precios de nuevos detalles se obtienen del menú en el servidor. El cobro calcula el monto a partir de los detalles persistidos, verifica la suma y los medios, y calcula la devuelta. | [Órdenes](backend/src/features/order/order.repository.js) · [Pago](backend/src/features/sales/checkoutPayments.js) |
| Descuento automático | Se descuentan y registran los insumos de las recetas al marcar la orden Lista o al completarla mediante el cobro o el flujo sin mesa. El descuento es transaccional y se registra una vez por orden. Cancelar un pedido ya preparado no devuelve el insumo consumido. Los platillos sin receta no generan consumo. | [Consumo](backend/src/features/inventory/consumeOrderInventory.js) |
| Gestión de recetas | En Editar platillo se pueden guardar y retirar ingredientes, con cantidades por porción y hasta dos decimales. | [Editor](frontend/src/features/menu/components/MenuRecipeEditor.jsx) · [API de recetas](backend/src/features/menu/menuRecipe.routes.js) |
| Pruebas automatizadas | Hay pruebas de autorización y pagos y una prueba HTTP sobre un esquema PostgreSQL aislado. `npm test` ejecuta las unitarias. `TEST_POSTGRES=1` habilita la prueba de integración con la configuración local de PostgreSQL. | [Pruebas](backend/test) |
| ESLint | Se corrigieron los siete errores del análisis inicial. | [Permisos](frontend/src/features/permissions/context/PermissionsContext.jsx) · [Mesas](frontend/src/features/tables/pages/TablesPage.jsx) · [Usuarios](frontend/src/features/users/pages/UserListPage.jsx) |
| Historial de notificaciones | Cada cuenta conserva en PostgreSQL los avisos detectados al consultar la bandeja y puede marcarlos como leídos. Se muestran los cien registros más recientes. Una condición que aparece y desaparece entre consultas no queda registrada. | [API de notificaciones](backend/src/features/notifications/notification.routes.js) · [Historial](frontend/src/features/home/components/NotificationHistory.jsx) |

Para el arranque local, configura PostgreSQL y `JWT_SECRET` en el entorno del backend. En una base vacía, `BOOTSTRAP_ADMIN_EMAIL` y `BOOTSTRAP_ADMIN_PASSWORD` permiten crear el primer administrador. SMTP se configura aparte si se va a demostrar recuperación. En una instalación existente, el siguiente arranque del backend aplica el esquema y la migración de contraseñas.

**Fecha de revisión** 3 de diciembre de 2026

**Base revisada** Rama `refactor/modules-003`, commit `c4275b8`, con los cambios locales de alertas, stock, roles y estados de órdenes presentes al iniciar la revisión.

El informe se basa en el árbol local de `frontend`, `backend`, las migraciones y la configuración disponible. El código de trabajo incluye cambios todavía sin commit. Las referencias son relativas a la raíz del repositorio. No se reproducen credenciales, contenido de archivos `.env` locales, datos de usuarios ni imágenes cargadas durante el uso del sistema. No se dispuso de una especificación completa, evidencia de despliegue remoto ni un informe formal de pruebas de aceptación.

**Criterio de evaluación**

- **Implementada** — Existe un flujo conectado en el código para el alcance indicado. Esta etiqueta no implica certificación ni verificación integral en navegador.
- **Parcial** — Hay un flujo utilizable con una limitación material, o existen componentes y tablas sin integración operativa completa.
- **No implementada** — No se encontró un flujo ejecutable para la capacidad indicada en la copia revisada.
- **No verificable** — La evidencia necesaria está fuera del repositorio o no se proporcionó.

## 1. Descripción general del proyecto

Restaurante Aurum es una aplicación web para gestionar la operación interna de un restaurante. Desde una sesión autenticada, el personal puede consultar el catálogo de platillos y las mesas. Según su rol y sus permisos, puede tramitar órdenes, mantener el inventario y el menú, administrar usuarios y proveedores, cobrar cuentas y consultar ventas. El administrador dispone de un panel con indicadores, órdenes recientes y alertas.

El frontend monta una SPA en React y consume una API HTTP de Express. PostgreSQL conserva los registros operativos y el servidor guarda las imágenes cargadas en un directorio local. [Entrada del frontend](frontend/src/main.jsx) · [Rutas de la aplicación](frontend/src/app/router.jsx) · [API](backend/src/app.js) · [Panel administrativo](frontend/src/features/home/components/AdminHomePage.jsx)

## 2. Problemática que resuelve

El sistema atiende la necesidad de coordinar el servicio, la preparación, el manejo de existencias y el cobro desde una misma aplicación. Una orden relaciona platillos, cantidades, servicio y, cuando corresponde, mesa. Esto permite consultar qué pedidos están activos, impedir la selección de una mesa ya ocupada en el flujo normal y recuperar el detalle de los pedidos al cobrar. El mínimo de inventario y las alertas operativas hacen visibles condiciones que de otra forma exigirían revisar varios listados por separado.

Esta problemática se infiere de los flujos implementados. El repositorio no aporta entrevistas, mediciones de tiempos ni cifras de pérdidas atribuibles al proceso anterior. [Formulario de órdenes](frontend/src/features/order/components/OrderForm.jsx) · [`lockAvailableTable`](backend/src/features/order/order.repository.js) · [`checkoutTable`](backend/src/features/sales/sale.repository.js) · [Resumen de alertas](frontend/src/features/home/data/dashboardSummary.js)

## 3. Objetivos y alcance del sistema

**Objetivo general** — Centralizar la gestión operativa del restaurante con una interfaz web y datos persistentes.

- Administrar usuarios, permisos, proveedores, insumos y platillos.
- Registrar órdenes para mesa, para llevar y a domicilio, con consulta y cambios de estado.
- Consultar la ocupación de mesas y registrar cobros con un comprobante interno.
- Mostrar indicadores, alertas y reportes descargables que apoyen la supervisión.

El alcance operativo visible es una instalación y su conjunto de mesas. Los pedidos a domicilio se registran como tipo de servicio. El código no muestra seguimiento de repartidores, tienda pública ni operación multisucursal. El cobro registra formas de pago internamente. La integración bancaria, una pasarela de pago y la facturación electrónica tributaria quedan fuera del alcance comprobado. [Router](frontend/src/app/router.jsx) · [Formulario de órdenes](frontend/src/features/order/components/OrderForm.jsx) · [API de ventas](backend/src/features/sales/sale.routes.js) · [PDF de comprobante](frontend/src/features/sales/utils/generateInvoicePdf.js)

## 4. Roles de usuario y sus permisos

La tabla resume la configuración inicial del código. Los permisos efectivos pueden cambiar según los registros de la base de datos. La configuración individual reemplaza las acciones del rol para el módulo correspondiente. El administrador se resuelve con todas las acciones en los cinco módulos configurables.

| Rol | Usuarios | Inventario | Órdenes | Menú | Proveedores |
| --- | --- | --- | --- | --- | --- |
| Administrador | V, C, E, D | V, C, E, D | V, C, E, D | V, C, E, D | V, C, E, D |
| Mesero | — | V | V, C, E | V | — |
| Cocinero | — | — | V, E | V | — |
| Cajero | — | V | V, C, E | V | — |
| Empleado | — | V | V, C, E | V | V |
| Usuario normal | — | — | V, C | V | — |

V = ver, C = crear, E = editar, D = eliminar o deshabilitar según el módulo. Empleado y Usuario normal siguen en la base y en la gestión de permisos. El formulario de creación presenta Administrador, Mesero, Cocinero y Cajero. Cocinero se incorpora al inicializar el backend. Panel y gestión de permisos tienen guardia de administrador en el frontend. Platillos y Mesas son accesibles desde una sesión autenticada. Ventas del día usa el permiso de lectura de órdenes. El perfil propio tiene una excepción en la guardia de navegación.

**Estado parcial de la autorización** — Las guardias y controles de interfaz están conectados. Varias operaciones del API, incluida la gestión de permisos, verifican autenticación sin aplicar los permisos efectivos del módulo en servidor. [Semillas de roles](backend/src/config/initDatabase.js) · [`getMyPermissions`](backend/src/features/permissions/permission.repository.js) · [Contexto](frontend/src/features/permissions/context/PermissionsContext.jsx) · [Guardias](frontend/src/features/auth/components/ProtectedRoute.jsx) · [Formulario de alta](frontend/src/features/users/components/UserRegisterForm.jsx) · [Rutas de permisos](backend/src/features/permissions/permission.routes.js)

## 5. Tecnologías utilizadas y justificación técnica

La justificación describe la función técnica que se observa en el código. El repositorio no contiene un registro formal de selección de tecnologías.

| Tecnología | Función observada y justificación | Evidencia |
| --- | --- | --- |
| JavaScript, React 19 y React Router 7 | Componentes declarativos, estado local, rutas anidadas y guardias. Permiten reutilizar el layout y los controles entre módulos. | [Frontend](frontend/package.json) · [App](frontend/src/app/App.jsx) · [Router](frontend/src/app/router.jsx) |
| Vite y plugin de React | Servidor de desarrollo y compilación del frontend en archivos estáticos. Configura el alias `@` hacia `src`. | [Vite](frontend/vite.config.js) |
| Tailwind CSS 4 y CSS personalizado | Utilidades responsive y nombres semánticos derivados del tema. | [Global](frontend/src/styles/global.css) · [Semántica](frontend/src/styles/semantic.css) |
| Node.js, Express 5 y `dotenv` | Proceso HTTP, middleware, API modular y configuración por entorno. | [Backend](backend/package.json) · [Servidor](backend/src/server.js) · [Configuración de base](backend/src/config/db.js) |
| PostgreSQL y `pg` | Integridad relacional, consultas parametrizadas, `JSONB`, transacciones y bloqueos de filas. | [Base de datos](backend/src/config/initDatabase.js) · [Órdenes](backend/src/features/order/order.repository.js) · [Ventas](backend/src/features/sales/sale.repository.js) |
| Zod | Validación declarativa de formularios y archivos en frontend. `joi` figura como dependencia del backend, sin uso observado en los flujos revisados. | [Esquema de usuarios](frontend/src/features/users/schemas/userSchema.js) · [Archivos](frontend/src/shared/schemas/fileSchema.js) · [Backend](backend/package.json) |
| `bcrypt`, `jsonwebtoken`, Nodemailer | Hash de contraseña, firma y verificación de sesión, y envío SMTP de códigos de recuperación. | [Autenticación](backend/src/features/auth/auth.service.js) · [Verificador JWT](backend/src/middlewares/auth.middleware.js) · [Correo](backend/src/config/mailer.js) |
| TanStack Table, Lucide y SweetAlert2 | Modelado de tablas, iconografía y confirmaciones compartidas. | [DataTable](frontend/src/shared/components/DataTable.jsx) · [Navbar](frontend/src/shared/layouts/Navbar.jsx) · [Servicio de alertas](frontend/src/shared/services/alertService.js) |
| jsPDF, jsPDF-AutoTable y SheetJS `xlsx` | Generación de comprobantes y reportes tabulares en el navegador. | [Reporte de usuarios](frontend/src/features/users/reports/services/generateUserReport.js) · [Comprobante](frontend/src/features/sales/utils/generateInvoicePdf.js) |

## 6. Arquitectura general del software

Arquitectura cliente-servidor con un frontend SPA, una API monolítica modular y una base relacional. Los módulos funcionales se organizan dentro del mismo proceso Express. Se comunican por llamadas de código, consultas a entidades compartidas y peticiones HTTP desde la interfaz.

```text
Navegador (React / Router / Tailwind)
    │ HTTP + JSON + Bearer JWT
    ▼
API Express → rutas → controladores → servicios → repositorios → PostgreSQL
    ├─ SMTP para recuperación de contraseña
    └─ Sistema de archivos para imágenes

Exportaciones PDF y XLSX generadas en el navegador
```

La separación por capas se observa en la mayoría de módulos. Cargas y notificaciones concentran lógica y consultas en sus propias rutas. No se encontraron servicios desplegables por módulo, un intermediario de mensajes ni comunicación WebSocket. [Montaje de API](backend/src/app.js) · [Controlador de órdenes](backend/src/features/order/order.controller.js) · [Servicio de órdenes](backend/src/features/order/order.service.js) · [Notificaciones](backend/src/features/notifications/notification.routes.js)

## 7. Estructura de carpetas y responsabilidades

| Carpeta | Responsabilidad |
| --- | --- |
| [`frontend/src/app`](frontend/src/app) | Arranque de la aplicación y enrutamiento. |
| [`frontend/src/features`](frontend/src/features) | Funcionalidades de negocio con páginas, componentes, servicios, esquemas y reportes, según el módulo. |
| [`frontend/src/shared`](frontend/src/shared) | Controles, layouts, validaciones transversales y servicios de UI y archivos. |
| [`frontend/src/styles`](frontend/src/styles) | Tokens, significado visual de los colores y estilos globales. |
| [`frontend/src/assets`](frontend/src/assets) y [`frontend/public`](frontend/public) | Recursos estáticos de la aplicación. |
| [`backend/src/features`](backend/src/features) | Rutas HTTP y lógica de persistencia y negocio por funcionalidad. |
| [`backend/src/config`](backend/src/config) y [`backend/src/middlewares`](backend/src/middlewares) | Pool PostgreSQL, inicialización, correo y filtros HTTP. |
| [`backend/database`](backend/database) | DDL y datos de arranque históricos, distribuidos en archivos SQL. |
| `backend/uploads` | Imágenes guardadas por el servidor, organizadas por módulo. |
| [`.vscode`](.vscode) | Tareas de compilación y previsualización en VS Code y ajustes del corrector. |

## 8. Arquitectura del frontend y backend

### Frontend

`main.jsx` importa los estilos y monta React con `StrictMode`. `App` monta `RouterProvider`. `ProtectedRoute` envuelve las rutas privadas con `PermissionsProvider`, y `DashboardLayout` monta la navegación, ejecuta la carga de indicadores y alertas y comparte resultados mediante el contexto de `Outlet`. Las páginas de los módulos usan servicios Fetch, con una URL base central y encabezado Bearer. Las tablas y tarjetas usan proyecciones diferentes del dato según el propósito de cada vista.

[Arranque](frontend/src/main.jsx) · [Guardias](frontend/src/features/auth/components/ProtectedRoute.jsx) · [Layout](frontend/src/shared/layouts/DashboardLayout.jsx) · [URL base](frontend/src/features/config/api.js) · [Servicio de órdenes](frontend/src/features/order/services/orderServices.js)

### Backend

`app.js` configura CORS, JSON, archivos estáticos, un filtro de entradas y las rutas. `server.js` espera el inicializador principal antes de escuchar. Los controladores traducen resultados a HTTP, los servicios delegan o normalizan datos según el módulo y los repositorios concentran el SQL con `pg`. `db.js` también inicia preparación de tablas al importar el módulo. El DDL está repartido entre estos inicializadores, rutinas de repositorio y archivos SQL, con riesgo de divergencia entre copias del esquema.

[App](backend/src/app.js) · [Arranque](backend/src/server.js) · [Pool e inicialización](backend/src/config/db.js) · [Inicializador explícito](backend/src/config/initDatabase.js) · [Normalización de mesas](backend/src/features/tables/table.service.js)

## 9. Base de datos, entidades y relaciones

| Entidades | Relaciones y uso real | Evidencia |
| --- | --- | --- |
| `roles`, `usuarios` | Un rol puede tener varios usuarios. El usuario conserva datos de identidad, contacto, estado, contraseña y URL de avatar. El sistema tiene compatibilidad residual con la tabla histórica `users`. | [DDL de usuarios](backend/database/migrations/0003_create_users_table.sql) · [Búsqueda de cuenta](backend/src/features/auth/auth.repository.js) |
| `role_permissions`, `user_permissions` | Un registro por rol o usuario y módulo. Las acciones se guardan en `JSONB`. | [DDL de permisos](backend/database/migrations/0022_create_permissions_tables.sql) · [Resolución](backend/src/features/permissions/permission.repository.js) |
| `contratos_laborales`, `auditoria_sistema` | Cada registro vincula un usuario. El alta y la edición pueden registrar fechas de contrato. La auditoría tiene esquema, sin escrituras operativas encontradas. | [Contratos](backend/database/migrations/0005_create_contrato_laboral_table.sql) · [Auditoría](backend/database/migrations/0006_create_auditoria_sistema.sql) · [Usuarios](backend/src/features/users/user.repository.js) |
| `suppliers`, `inventory`, `inventory_entries` | Un proveedor puede abastecer varios insumos. Una entrada vincula insumo y usuario. El módulo actual actualiza stock en `inventory`, con mínimo, costo, vencimiento y avería. No se encontró un flujo que registre entradas en `inventory_entries`. | [Inventario](backend/src/features/inventory/inventory.repository.js) · [Entradas](backend/database/migrations/0014_create_inventor_entries_table.sql) |
| `menu_categories`, `menu_items`, `menu_recipes` | Una categoría agrupa platillos. La tabla de recetas vincula platillos con insumos y cantidades requeridas. El catálogo y la gestión de menú leen los mismos platillos con representaciones diferentes. | [Recetas](backend/database/migrations/0016_create_menu_recipes_table.sql) · [Menú](backend/src/features/menu/menu.repository.js) · [Catálogo](backend/src/features/products/product.repository.js) |
| `dining_tables`, `orders`, `order_details` | Una orden se asocia a un usuario y opcionalmente a una mesa. Una orden tiene varios detalles, cada uno vinculado a un platillo, con cantidad, precio y subtotal. | [Órdenes](backend/database/migrations/0018_create_order_table.sql) · [Detalles](backend/database/migrations/0020_create_order_details.sql) · [Repositorio](backend/src/features/order/order.repository.js) |
| `sales` | Identifica la venta y el número de comprobante. Mesa y responsable tienen FK opcional. Los identificadores de órdenes, artículos y pagos se guardan como instantáneas en `JSONB`. | [`ensureSalesTable` y `checkoutTable`](backend/src/features/sales/sale.repository.js) |
| `password_reset_tokens`, `login_attempts` | Códigos con vigencia y marca de uso. Conteo y ventana de intentos por correo normalizado, con bloqueo temporal. La asociación se realiza por correo. | [Inicializador](backend/src/config/initDatabase.js) · [Repositorio de autenticación](backend/src/features/auth/auth.repository.js) |

La base debe existir antes de ejecutar el backend. No se encontró un único `.sql` que reproduzca todo el esquema actual. Los scripts históricos incluyen una eliminación de `users` y dos archivos con prefijo `0027`, mientras el arranque ejecuta una selección explícita y DDL adicional. Para una entrega reproducible conviene consolidar el esquema operativo y comprobarlo en una base limpia. [SQL histórico](backend/database/migrations) · [Inicializador](backend/src/config/initDatabase.js)

## 10. Módulos implementados y sus funcionalidades

| Módulo | Estado y alcance | Evidencia |
| --- | --- | --- |
| Autenticación | **Implementada** para ingreso, salida local, rutas privadas y aviso de inactividad. Recuperación **parcialmente verificada** en este informe, porque la entrega SMTP depende del entorno. | [Auth](backend/src/features/auth) · [Vistas](frontend/src/features/auth/components) |
| Usuarios | **Implementada** la consulta, alta, edición, deshabilitación, foto y datos básicos de contrato. Gestión laboral avanzada **no implementada**. | [Usuarios](frontend/src/features/users) · [Repositorio](backend/src/features/users/user.repository.js) |
| Permisos | **Parcial**. Edición por rol y usuario y control de interfaz. Aplicación en servidor incompleta. | [Pantalla](frontend/src/features/permissions/pages/PermissionsPage.jsx) · [API](backend/src/features/permissions) |
| Proveedores | **Implementada** la gestión de datos de contacto, consulta, estado, imagen y reportes. El insumo admite relación con un proveedor. | [Proveedor](frontend/src/features/provider) · [Repositorio](backend/src/features/provider/provider.repository.js) |
| Inventario | **Implementada** la gestión de insumos, mínimo, cantidad, vencimiento, avería y estados. Trazabilidad de movimientos y control por lote **parciales o ausentes**. | [Formularios](frontend/src/features/inventory/components) · [Repositorio](backend/src/features/inventory/inventory.repository.js) |
| Menú y platillos | **Implementadas** gestión de menú, categorías, precio, imagen, estado y disponibilidad para pedidos. El catálogo tiene filtro por categoría y paginación. Recetas **parciales** por falta de una interfaz operativa identificada para administrarlas. El catálogo de Platillos proyecta `isActive` y el selector de órdenes usa `isAvailable` además del estado. | [Edición de menú](frontend/src/features/menu/components/MenuEditForm.jsx) · [Platillos](frontend/src/features/products/pages/DishesPage.jsx) · [Catálogo del pedido](frontend/src/features/order/components/OrderForm.jsx) |
| Órdenes | **Implementadas** creación, consulta, edición, tablero, búsqueda, filtros, paginación, estado y reportes. La validación de insumos en edición **depende de recetas registradas**. | [Tablero](frontend/src/features/order/pages/OrderBoardPage.jsx) · [Tarjeta y acciones](frontend/src/features/order/components/OrderCard.jsx) · [Repositorio](backend/src/features/order/order.repository.js) |
| Mesas y ventas | **Implementados** gestión operativa de mesas, ocupación, cobro y registro de ventas, medios combinados en el formulario, consulta diaria y comprobante interno. Cálculo y autorización del cobro **parciales** por la confianza del API en parte del payload y la falta de guardias por operación. | [Mesas](frontend/src/features/tables/pages/TablesPage.jsx) · [Modal de pago](frontend/src/features/tables/components/TablePaymentModal.jsx) · [Ventas](backend/src/features/sales/sale.repository.js) |
| Panel y notificaciones | **Implementados** indicadores, órdenes recientes, alertas del inventario, seguridad y avisos operativos por rol. Entrega por consulta periódica. Bandeja persistente por destinatario y estados leído/no leído **no implementados**. | [Resumen](frontend/src/features/home/data/dashboardSummary.js) · [Avisos por rol](backend/src/features/notifications/notification.routes.js) · [Campana](frontend/src/shared/layouts/Navbar.jsx) |
| Reportes | **Implementadas** exportaciones PDF/XLSX en usuarios, proveedores, inventario, menú y órdenes. Ventas tiene comprobante PDF y vista diaria. | [Usuarios](frontend/src/features/users/reports) · [Proveedores](frontend/src/features/provider/reports) · [Inventario](frontend/src/features/inventory/reports) · [Menú](frontend/src/features/menu/reports) · [Órdenes](frontend/src/features/order/reports) |
| Soporte | **Parcial**. El modal abre el cliente de correo con `mailto:`. Existe un servicio de contacto en frontend, pero no se observó una ruta `/api/contact` en Express. | [Modal](frontend/src/features/contact/components/SupportModal.jsx) · [Servicio](frontend/src/features/contact/services/contactService.js) · [Registro de API](backend/src/app.js) |

## 11. Comunicación e integración entre módulos

- **Menú y órdenes** — El formulario consume el menú y utiliza identificadores de platillos para guardar los detalles. Filtra los platillos no disponibles. En la edición, el repositorio compara cantidades de los detalles multiplicadas por requisitos de ingredientes y agrupadas por insumo. [Formulario](frontend/src/features/order/components/OrderForm.jsx) · [Repositorio](backend/src/features/order/order.repository.js)
- **Órdenes, mesas y ventas** — El backend consulta órdenes activas para calcular ocupación. El cobro toma sus detalles, persiste la venta, completa las órdenes y actualiza la mesa dentro de una transacción. Las órdenes listas permanecen activas a estos efectos. [Mesas](backend/src/features/tables/table.repository.js) · [Ventas](backend/src/features/sales/sale.repository.js)
- **Roles y navegación** — `/api/permissions/me` entrega los permisos efectivos. `PermissionsProvider` alimenta las guardias, la navegación y los botones. [Contexto](frontend/src/features/permissions/context/PermissionsContext.jsx) · [Guardias](frontend/src/features/auth/components/ProtectedRoute.jsx)
- **Panel y campana** — `useDashboardData` hace consultas periódicas cada 60 segundos cuando la pestaña está visible, recarga al recuperar foco y escucha eventos como `orders:updated`, `inventory:updated`, `menu:updated` y `users:updated`. Los eventos son del navegador dentro de la página. El layout comparte el mismo conjunto de alertas entre ambas vistas. [Hook](frontend/src/features/home/hooks/useDashboardData.js) · [Layout](frontend/src/shared/layouts/DashboardLayout.jsx)
- **Imágenes** — `uploadService` lee un archivo y lo envía en Base64. Express escribe el binario y devuelve una URL que los servicios de usuario, menú y proveedor incorporan al registro. La subida y el guardado del registro son operaciones separadas y pueden quedar archivos huérfanos si falla la segunda. [Cliente de carga](frontend/src/shared/services/uploadService.js) · [Servidor de carga](backend/src/features/uploads/upload.routes.js)

## 12. Flujos de negocio principales

1. **Ingreso** — El usuario completa el formulario validado con Zod. La API busca la cuenta y comprueba la contraseña y el estado. Con el JWT en `sessionStorage`, la app carga permisos y dirige al panel o al catálogo según el rol. [Login](frontend/src/features/auth/components/Login.jsx) · [Auth](backend/src/features/auth/auth.service.js)
2. **Pedido** — Se eligen tipo de servicio, mesa cuando aplica, platillos y cantidades. El backend bloquea la mesa candidata con `FOR UPDATE`, comprueba disponibilidad y guarda cabecera y detalles. En edición, si hay faltantes, revierte los cambios al punto de guardado, conserva el aviso en `orders.stock_shortage` y devuelve un conflicto. [Formulario](frontend/src/features/order/components/OrderForm.jsx) · [Repositorio](backend/src/features/order/order.repository.js) · [Controlador](backend/src/features/order/order.controller.js)
3. **Preparación y cancelación** — Las tarjetas permiten marcar lista una orden o cancelarla con confirmación. El API registra el instante del cambio y limita las transiciones de estas acciones. Los avisos de nueva orden corresponden a cocina, los de orden lista a meseros y los de cancelación a ambos roles. [Tarjeta](frontend/src/features/order/components/OrderCard.jsx) · [Cambio de estado](backend/src/features/order/order.repository.js) · [Destinatarios](backend/src/features/notifications/notification.routes.js)
4. **Cobro de mesa** — El operador consulta órdenes activas, revisa el importe y registra efectivo, tarjeta o transferencia, incluidos pagos combinados. `checkoutTable` bloquea registros, consolida el detalle, genera `FAC-…`, completa las órdenes y libera la mesa. El comprobante se consulta y exporta. La API también expone una acción separada de liberación de mesa. [Pago](frontend/src/features/tables/components/TablePaymentModal.jsx) · [Cobro](backend/src/features/sales/sale.repository.js) · [Ventas del día](frontend/src/features/sales/components/DailySalesPage.jsx) · [Liberación](backend/src/features/tables/table.repository.js)
5. **Supervisión** — El administrador consulta indicadores, abre una alerta y navega al detalle o listado. Stock bajo, agotado, vencido, próximo a vencer y averiado se derivan de inventario. Los contratos próximos a vencer se consultan desde las fechas registradas. [Alertas del panel](frontend/src/features/home/components/DashboardAlerts.jsx) · [Cálculo](frontend/src/features/home/data/dashboardSummary.js) · [Consulta por roles](backend/src/features/notifications/notification.routes.js)

## 13. Autenticación, autorización y seguridad

**Controles presentes**

- JWT firmado, con expiración configurable y valor por defecto de ocho horas. Express verifica firma y expiración. El cliente decodifica el contenido para navegación y aplica una salida local por inactividad de 15 minutos, con aviso un minuto antes. [Servicio de auth](backend/src/features/auth/auth.service.js) · [Verificación](backend/src/middlewares/auth.middleware.js) · [Guardia](frontend/src/features/auth/components/ProtectedRoute.jsx)
- Contraseñas nuevas o modificadas con `bcrypt`. El login conserva compatibilidad con registros en texto plano. La recuperación guarda un código de cuatro dígitos con vigencia de 15 minutos y marca de uso. El correo se envía mediante SMTP. [Servicio de usuarios](backend/src/features/users/user.service.js) · [Recuperación](backend/src/features/auth/auth.service.js) · [Repositorios de auth](backend/src/features/auth/auth.repository.js)
- Bloqueo temporal de 15 minutos al tercer fallo registrado en una cuenta activa. Los intentos se actualizan con una operación atómica en PostgreSQL. La notificación de accesos sospechosos aparece para administradores ante fallos repetidos en una ventana de 15 minutos. Los avisos de seguridad presentan conteos agregados. [Intentos](backend/src/features/auth/auth.repository.js) · [Rutas de auth](backend/src/features/auth/auth.routes.js) · [Avisos](backend/src/features/notifications/notification.routes.js)
- SQL parametrizado en operaciones de datos, filtro global de patrones y restricciones de clave, tipo y tamaño. En archivos se valida módulo destino, formato declarado o extensión y límite de 10 MB, y se genera un nombre en el servidor. [Filtro HTTP](backend/src/middlewares/security.middleware.js) · [Ruta de archivos](backend/src/features/uploads/upload.routes.js) · [Pedidos](backend/src/features/order/order.repository.js)

**Brechas relevantes**

| Hallazgo | Implicación para la evaluación |
| --- | --- |
| Muchas rutas autenticadas no usan autorización por acción o propiedad. El middleware `requirePermission` no está cableado y referencia un servicio de acceso que no se encontró en el árbol. | El control de interfaz no acredita RBAC completo. Las operaciones críticas deben revisar rol, permiso y recurso también en servidor. |
| Hay un secreto JWT de respaldo en código, credenciales de arranque en la lógica de datos iniciales y compatibilidad con contraseña de texto plano. | Conviene retirar los valores de respaldo, revisar la provisión inicial y migrar las credenciales antiguas. El informe omite los valores. |
| El código de recuperación usa `Math.random`, se guarda directamente y no se encontró un límite específico de intentos para verificarlo. La actualización de contraseña y el consumo del código son operaciones separadas. | La recuperación requiere reforzar aleatoriedad, manejo del código y atomicidad antes de considerarla endurecida. |
| Imágenes servidas mediante rutas estáticas públicas. La carga valida MIME declarado o extensión y tamaño. | El acceso a archivos y el contenido real de las imágenes merecen controles adicionales según su sensibilidad. |
| El cierre de sesión retira el JWT local. No se observó revocación de tokens emitidos ni inactividad impuesta en la API. | La sesión del navegador y la vigencia del JWT en servidor tienen alcances distintos. |

[Rutas y montaje](backend/src/app.js) · [Middleware de permisos](backend/src/middlewares/permission.middleware.js) · [Rutas de administración de permisos](backend/src/features/permissions/permission.routes.js) · [Datos de arranque](backend/src/config/db.js) · [Recuperación y JWT](backend/src/features/auth/auth.service.js) · [Cierre de sesión](frontend/src/features/auth/schemas/logoutService.js)

## 14. Componentes reutilizables

| Componente o familia | Reutilización observada |
| --- | --- |
| `Input`, `Select`, `Checkbox`, `FileInput` | Etiquetas, controles, errores de campo, selector con flecha y vista previa de archivos según el tipo. `FileInput` usa URL temporales de objetos y limpia recursos asociados. |
| `Button`, `IconButton`, `StatusBadge`, `StatusSwitch` | Variantes visuales y acciones de uso repetido. Los botones de icono separan el tamaño táctil del tamaño del icono. |
| `DataTable`, `SearchField`, `ListPageHeader`, `RowActions` | Composición de listados, búsqueda, paginación, encabezado y acciones por fila según el módulo. |
| `Dropdown`, `DropdownTrigger`, `DropdownContent`, `DropdownItem` | Menús de perfil, navegación móvil y notificaciones. Comparten estado, cierre por clic exterior y Escape. |
| `DashboardPanel`, `DashboardIcon`, `DashboardAlerts` | Paneles, iconos por tipo de aviso y enlaces a las vistas de destino. |

La composición se apoya en propiedades y variantes. `Dropdown` usa contexto local y `cloneElement` para transferir comportamiento al disparador y a elementos enlazados. Las confirmaciones y alertas modales se centralizan mediante funciones sobre SweetAlert2. [Componentes compartidos](frontend/src/shared/components) · [Tabla](frontend/src/shared/components/DataTable.jsx) · [Dropdown](frontend/src/shared/components/Dropdown.jsx) · [Servicio de alertas](frontend/src/shared/services/alertService.js) · [Paneles](frontend/src/features/home/components)

## 15. Sistema de diseño — tokens, semantic y global

| Archivo | Papel |
| --- | --- |
| [`tokens.css`](frontend/src/styles/tokens.css) | Define valores base de paletas, tipografía, tamaños y radios. |
| [`semantic.css`](frontend/src/styles/semantic.css) | Asigna funciones visuales a los valores base, como texto, fondo, marca, peligro, barra de navegación y campos. `:root.dark` redefine los roles para el tema oscuro. |
| [`global.css`](frontend/src/styles/global.css) | Importa las capas de CSS y Tailwind. `@theme inline` expone variables como utilidades de color y texto. `@layer components` incluye estilos compartidos de formularios. |

Por ejemplo, el color del borde de campos de creación se obtiene de `--semantic-form-field-border`. Los colores de navegación se exponen con utilidades como `text-nav-text`. Este esquema permite cambiar el tema manteniendo estable la intención del componente. La cobertura es **parcial** en términos de consistencia total, porque coexisten valores arbitrarios y estilos específicos de componentes. [Campo compartido](frontend/src/shared/components/Select.jsx) · [Navbar](frontend/src/shared/layouts/Navbar.jsx)

## 16. Diseño responsive y modo oscuro

- **Móvil** — El menú principal de módulos pasa del lateral a una barra inferior flotante con forma de cápsula. Conserva el degradado de marca, usa iconos y reserva espacio en el contenido con soporte para el área segura. En el navbar superior, un botón con fondo transparente despliega Platillos, Mesas y, según acceso, Órdenes y Panel. [Layout](frontend/src/shared/layouts/DashboardLayout.jsx) · [Menú lateral e inferior](frontend/src/shared/layouts/Sidenav.jsx) · [Navbar](frontend/src/shared/layouts/Navbar.jsx)
- **Escritorio** — La barra lateral vuelve al costado a partir de `md` y se expande con interacción. La navegación superior presenta sus enlaces en línea a partir de `xl`. Los listados y el tablero adaptan distribución y presentación mediante utilidades responsive y consultas de contenedor. [Sidenav](frontend/src/shared/layouts/Sidenav.jsx) · [Tablero](frontend/src/features/order/pages/OrderBoardPage.jsx) · [Controles de órdenes](frontend/src/features/order/components/OrderListControls.jsx) · [DataTable](frontend/src/shared/components/DataTable.jsx)
- **Tema** — El botón de sol/luna aplica `.dark` en el elemento raíz y persiste la elección en `localStorage`. Un script en `index.html` restaura el tema al cargar. La semántica de CSS cambia colores y `global.css` ajusta `color-scheme`. [Navbar](frontend/src/shared/layouts/Navbar.jsx) · [Carga de tema](frontend/index.html) · [Semántica](frontend/src/styles/semantic.css) · [Global](frontend/src/styles/global.css)

El código incorpora nombres accesibles, estados de foco y cierre con Escape en varios controles. No se realizó una prueba integral de accesibilidad, contraste o compatibilidad en dispositivos durante el informe. [Dropdown](frontend/src/shared/components/Dropdown.jsx) · [Sidenav](frontend/src/shared/layouts/Sidenav.jsx)

## 17. Patrones de diseño y buenas prácticas aplicadas

- **Separación por capas** — Rutas, controladores, servicios y repositorios con responsabilidades diferenciadas. Algunos servicios delegan directamente, y existen excepciones como notificaciones y carga de archivos. [Órdenes](backend/src/features/order) · [Notificaciones](backend/src/features/notifications/notification.routes.js)
- **Repositorio** — El SQL vive en módulos de persistencia, con consultas parametrizadas. Las transacciones de cobro y pedido agrupan pasos consistentes, y las lecturas con bloqueo reducen conflictos en mesa y órdenes. [Inventario](backend/src/features/inventory/inventory.repository.js) · [Orden](backend/src/features/order/order.repository.js) · [Venta](backend/src/features/sales/sale.repository.js)
- **Composición de componentes y componentes compuestos** — El menú `Dropdown` y los layouts anidados permiten combinar comportamientos sin duplicarlos por pantalla. [Dropdown](frontend/src/shared/components/Dropdown.jsx) · [Router](frontend/src/app/router.jsx)
- **Exportación según formato** — Los reportes separan selección de campos, construcción de datos y exportación. La selección PDF/XLSX se realiza por código condicional y funciones específicas. Hay implementaciones repetidas entre módulos y en algunos modales. [Reporte de inventario](frontend/src/features/inventory/reports/services/generateInventoryReport.js) · [Configuración del reporte](frontend/src/features/inventory/reports/components/InventoryReportConfigModal.jsx) · [Dataset](frontend/src/features/inventory/reports/utils/buildReportDataset.js)

Estas decisiones respaldan una arquitectura modular por capas. El código no aporta evidencia para presentarla como arquitectura hexagonal, microservicios o arquitectura dirigida por eventos distribuida.

## 18. Gestión de estados, validaciones y manejo de errores

El estado se divide en `useState` para formularios, modales y listados, Context para permisos, contexto de `Outlet` para el tablero y `sessionStorage` para la sesión. Cálculos derivados usan funciones de resumen o `useMemo`, como el total del modal de pago. `AbortController` evita aplicar respuestas de peticiones reemplazadas en las vistas que lo usan.

Los formularios con `safeParse` convierten errores de esquema en mensajes por campo. Las restricciones de backend varían por módulo. Mesas normaliza y comprueba el payload, órdenes valida los detalles, y ventas comprueba identificador y total positivo. El frontend combina estados de espera, errores en línea, confirmaciones y avisos con SweetAlert2. Controladores devuelven códigos como 400, 401, 403, 404, 409, 422 o 500 según el flujo. El tratamiento de errores y la validación del backend no son uniformes, y algunos controladores devuelven mensajes internos.

[Permisos](frontend/src/features/permissions/context/PermissionsContext.jsx) · [Carga de datos](frontend/src/features/home/hooks/useDashboardData.js) · [Esquema de usuario](frontend/src/features/users/schemas/userSchema.js) · [Control de foto](frontend/src/features/users/components/UserRegisterForm.jsx) · [Mesa](backend/src/features/tables/table.service.js) · [Orden](backend/src/features/order/order.controller.js) · [Venta](backend/src/features/sales/sale.service.js)

## 19. Pruebas de software

| Verificación | Resultado o estado |
| --- | --- |
| Compilación de producción del frontend | **Ejecutada y exitosa** con `npm run build -- --outDir` hacia una carpeta temporal. Vite advirtió que un bloque JavaScript supera 500 kB minificado. |
| Sintaxis del backend | **Ejecutada y exitosa** con `node --check` en los 50 archivos JavaScript de `backend/src`. Esta revisión no verifica importaciones inactivas, conexión ni comportamiento HTTP. |
| ESLint global del frontend | **Ejecutado con 7 errores, 0 advertencias**. Se localizaron en `PermissionsContext.jsx`, `TableFormModal.jsx`, `TablePaymentModal.jsx` y `UserListPage.jsx`. Incluyen actualizaciones de estado en efectos, una regla de Fast Refresh y símbolos sin uso. |
| Suite automatizada y cobertura | **No implementadas en la copia revisada**. El backend tiene un script `test` que informa que no hay pruebas especificadas. El frontend declara `lint`, `build` y `preview`, sin script de pruebas. |
| Aceptación funcional en navegador, entrega SMTP y despliegue | **No verificados en esta revisión**. Compilar y revisar sintaxis no cubre estos escenarios. |

Para sustentar resultados funcionales conviene documentar casos reproducibles con datos de prueba y el resultado real: permisos por rol en UI y API, conflicto de mesa, edición con stock insuficiente, cobro doble de una misma mesa, recuperación de contraseña y exportación real de PDF/XLSX. La matriz de la sección 21 es una evaluación de implementación, no un acta de pruebas ejecutadas.

[Scripts frontend](frontend/package.json) · [Scripts backend](backend/package.json) · [Reglas de lint](frontend/eslint.config.js) · [Contexto](frontend/src/features/permissions/context/PermissionsContext.jsx) · [Formulario de mesa](frontend/src/features/tables/components/TableFormModal.jsx) · [Pago](frontend/src/features/tables/components/TablePaymentModal.jsx) · [Listado de usuarios](frontend/src/features/users/pages/UserListPage.jsx)

## 20. Infraestructura, Docker y despliegue

- **Disponible** — Frontend con Vite para desarrollo, compilación y previsualización. Backend con `node src/server.js` y opción `node --watch`. PostgreSQL se configura con `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` y `DB_NAME`. El frontend consume `VITE_API_URL`. La recuperación requiere SMTP configurado. [Vite](frontend/vite.config.js) · [API base](frontend/src/features/config/api.js) · [Entorno de ejemplo](backend/.env.example) · [Correo](backend/src/config/mailer.js)
- **Condiciones para publicar** — La SPA necesita resolución de rutas hacia `index.html`, el API requiere una base accesible y los archivos cargados necesitan almacenamiento persistente. CORS está definido con orígenes de desarrollo local. Deben configurarse el origen efectivo, HTTPS, el secreto JWT y el manejo de archivos y respaldos en producción. [Rutas SPA](frontend/src/app/router.jsx) · [App Express](backend/src/app.js) · [Cargas](backend/src/features/uploads/upload.routes.js)
- **No encontrado o no verificable** — No se localizaron `Dockerfile`, Docker Compose, manifiestos de orquestación ni workflows CI/CD en el árbol analizado. Los archivos de entorno y scripts de arranque no acreditan un despliegue efectuado. El README visible es la plantilla de React/Vite y no documenta la operación completa. [README](frontend/README.md) · [Arranque](backend/src/server.js)

## 21. Cumplimiento de requerimientos funcionales y no funcionales

No se localizó una especificación oficial de RF/RNF en la copia revisada. La siguiente trazabilidad usa exclusivamente los identificadores y descripciones que proporcionó el usuario durante la conversación. No asigna porcentajes ni extrapola otros requisitos.

| Referencia suministrada | Estado | Evidencia y límites |
| --- | --- | --- |
| RFADMIN08 — Inventario próximo a agotarse | **Implementada** | El repositorio marca stock bajo cuando la cantidad positiva llega al mínimo o queda por debajo. El resumen muestra el aviso en panel y campana. [Inventario](backend/src/features/inventory/inventory.repository.js) · [Resumen](frontend/src/features/home/data/dashboardSummary.js) |
| RFADMIN08 / RFADMIN11 — Vencido y próximo a vencer | **Implementadas como derivaciones** | La fecha se guarda en el insumo y se consulta para alertas. Para registros activos, se distinguen fechas anteriores a hoy y fechas dentro de los siguientes siete días, incluido hoy. [Formulario](frontend/src/features/inventory/components/InventoryEditForm.jsx) · [Resumen](frontend/src/features/home/data/dashboardSummary.js) |
| RFADMIN11 — Producto agotado o averiado | **Implementadas como derivaciones** | Agotado se deriva de cantidad cero o menor, y averiado de una marca editable. Ambas generan aviso. El extracto no exige manejo por unidades dañadas o por lotes. [Repositorio](backend/src/features/inventory/inventory.repository.js) · [Formulario](frontend/src/features/inventory/components/InventoryEditForm.jsx) |
| RFADMIN29 — Sin existencias al modificar una orden | **Parcial** | La edición valida disponibilidad del platillo y cantidades de los ingredientes si existen recetas. Guarda el faltante, devuelve `409` y revierte la edición. No se identificó gestión de recetas desde la UI ni descuento automático de inventario. [Orden](backend/src/features/order/order.repository.js) · [DDL recetas](backend/database/migrations/0016_create_menu_recipes_table.sql) |
| RNF11 — Bloqueo tras tres intentos fallidos | **Implementada para cuentas activas identificadas** | Bloqueo temporal de 15 minutos y aviso al iniciar sesión. La notificación administrativa expone conteo, según permisos. No se evaluó la resistencia ante ataques distribuidos ni se dispone del texto completo del RNF. [Auth](backend/src/features/auth/auth.service.js) · [Intentos](backend/src/features/auth/auth.repository.js) |

Los avisos adicionales solicitados también están conectados. Cocina recibe nuevas órdenes de las últimas 24 horas. Meseros reciben órdenes listas de la ventana operativa y ambos roles reciben cancelaciones recientes. El administrador ve demoras a partir de 15 minutos, contratos vigentes que finalizan dentro de 30 días y fallos de acceso repetidos. Administradores y meseros ven platillos activos marcados como no disponibles. Se presentan grupos de avisos consultables, sin confirmación individual de recepción. [Consulta de notificaciones](backend/src/features/notifications/notification.routes.js) · [Presentación](frontend/src/features/home/data/operationalAlerts.js) · [Demoras](frontend/src/features/home/data/dashboardSummary.js)

Otros aspectos evaluables por código son la adaptación responsive y el tema oscuro, **implementados**, y el control de acceso integral, **parcial**. Rendimiento bajo carga, disponibilidad, accesibilidad formal y cumplimiento normativo quedan **no verificables** sin criterios y mediciones. [Layout](frontend/src/shared/layouts/DashboardLayout.jsx) · [Tema](frontend/src/styles/semantic.css) · [Rutas backend](backend/src/app.js)

## 22. Decisiones técnicas relevantes

| Decisión observable | Efecto técnico |
| --- | --- |
| Mantener una API modular y SQL explícito | Facilita seguir operaciones y transacciones concretas. Obliga a mantener consultas, DDL y tipos de datos sincronizados en distintas rutas. [Backend](backend/src/features) · [Inicializador](backend/src/config/initDatabase.js) |
| Modelar permisos como acciones JSON por módulo | Da flexibilidad a roles y excepciones individuales. Una excepción individual define el conjunto de acciones del módulo. [Permisos](backend/src/features/permissions/permission.repository.js) |
| Vincular las órdenes a una mesa opcional | Permite representar mesa, retiro y domicilio con la misma cabecera. El bloqueo de mesa se aplica cuando se pretende asignarla. [Órdenes](backend/src/features/order/order.repository.js) |
| Guardar instantáneas de líneas y pagos de la venta | Permite reproducir el comprobante aunque cambie el menú. El JSON conserva el detalle histórico y tiene menos restricciones relacionales que tablas con FK por elemento. [Ventas](backend/src/features/sales/sale.repository.js) |
| Consultar avisos periódicamente y derivarlos de estados de negocio | Evita duplicar todos los datos en una bandeja. La entrega depende del refresco y de la ventana temporal del aviso. [Hook](frontend/src/features/home/hooks/useDashboardData.js) · [Consulta](backend/src/features/notifications/notification.routes.js) |
| Generar documentos en el navegador y subir imágenes al servidor local | Reduce los servicios necesarios para exportar. La generación carga el navegador y la conservación de imágenes depende del almacenamiento del servidor. [Exportación](frontend/src/features/users/reports/services/generateUserReport.js) · [Cargas](backend/src/features/uploads/upload.routes.js) |

## 23. Fortalezas, limitaciones y oportunidades de mejora

**Fortalezas**

- Flujo conectado de pedido, ocupación de mesa, cobro y comprobante. Las transacciones y bloqueos respaldan operaciones que afectan varias tablas. [Pedidos](backend/src/features/order/order.repository.js) · [Ventas](backend/src/features/sales/sale.repository.js)
- Interfaz con navegación por rol, componentes reutilizables, tema oscuro y diseño adaptado a móviles. [Compartidos](frontend/src/shared) · [Tokens y tema](frontend/src/styles)
- Evidencia visible de supervisión mediante alertas e indicadores y posibilidad de exportar reportes sin intervención manual sobre la base. [Panel](frontend/src/features/home/components/AdminHomePage.jsx) · [Reportes](frontend/src/features/inventory/reports)

**Limitaciones y prioridades**

| Prioridad sugerida | Mejora | Evidencia |
| --- | --- | --- |
| Alta | Aplicar autorización de backend por acción y recurso, retirar secretos de respaldo, eliminar compatibilidad con contraseñas en claro y reforzar recuperación. | [App](backend/src/app.js) · [Permisos](backend/src/features/permissions/permission.routes.js) · [Auth](backend/src/features/auth/auth.service.js) |
| Alta | Recalcular el importe y validar métodos, montos conciliados y estados de órdenes en el backend de cobro. El repositorio obtiene detalles persistidos pero da prioridad a un total positivo del payload. | [Servicio de ventas](backend/src/features/sales/sale.service.js) · [Repositorio](backend/src/features/sales/sale.repository.js) |
| Alta | Consolidar el arranque SQL en migraciones versionadas y una instalación reproducible. Agregar pruebas de integración y aceptación con datos controlados. | [Base](backend/src/config/db.js) · [Inicializador](backend/src/config/initDatabase.js) · [Scripts SQL](backend/database/migrations) |
| Media | Completar la gestión de recetas, los movimientos de inventario y el descuento de existencias. Agregar la escritura de auditoría con eventos de cambios sensibles. | [Recetas](backend/database/migrations/0016_create_menu_recipes_table.sql) · [Entradas](backend/database/migrations/0014_create_inventor_entries_table.sql) · [Auditoría](backend/database/migrations/0006_create_auditoria_sistema.sql) |
| Media | Reducir duplicación de reportes, unificar validación y respuestas HTTP, resolver lint, separar cargas pesadas del bundle y añadir criterios de accesibilidad y pruebas móviles. | [Reportes](frontend/src/features/order/reports) · [Config de build](frontend/vite.config.js) · [ESLint](frontend/eslint.config.js) |

## 24. Funcionalidades destacadas para demostrar durante la sustentación

| Orden | Demostración | Evidencia esperada y preparación |
| --- | --- | --- |
| 1 | Iniciar como administrador y luego como mesero o cocinero | Mostrar las opciones visibles y el acceso diferenciado al panel. Preparar cuentas de prueba. Explicar que el control de interfaz es más completo que el del API. [Permisos](frontend/src/features/permissions/pages/PermissionsPage.jsx) · [Guardias](frontend/src/features/auth/components/ProtectedRoute.jsx) |
| 2 | Crear un pedido de mesa, marcarlo listo y cobrarlo | Mostrar mesa disponible, registro de platillos, cambio de estado, pagos y comprobante. Después, consultar la venta por fecha y confirmar el estado de la mesa. [Tablero](frontend/src/features/order/pages/OrderBoardPage.jsx) · [Mesas](frontend/src/features/tables/pages/TablesPage.jsx) · [Ventas](frontend/src/features/sales/components/DailySalesPage.jsx) |
| 3 | Mostrar alertas de stock y vencimiento | Preparar un insumo activo con mínimo igual a stock positivo, otro agotado y un tercero con fecha cercana o avería. Mostrar que panel y campana presentan las mismas alertas de inventario. [Inventario](frontend/src/features/inventory/components/InventoryEditForm.jsx) · [Panel](frontend/src/features/home/components/DashboardAlerts.jsx) · [Campana](frontend/src/shared/layouts/Navbar.jsx) |
| 4 | Mostrar avisos por rol durante la operación | Usar sesiones de prueba separadas. Crear una orden, pasarla a Lista y cancelar otra. Mostrar el aviso que corresponde a cocina y al mesero. Permitir la recarga por foco o el intervalo de consulta. [Tarjetas](frontend/src/features/order/components/OrderCard.jsx) · [Avisos API](backend/src/features/notifications/notification.routes.js) |
| 5 | Demostrar el rechazo de una edición sin existencias | Preparar una receta e insumos en una base de demostración, o un platillo ya agregado que posteriormente deje de estar disponible. Confirmar que el intento falla y que el pedido previo conserva sus detalles. [Validación](backend/src/features/order/order.repository.js) · [Conflicto HTTP](backend/src/features/order/order.controller.js) |
| 6 | Enseñar navegación móvil, cambio de tema y reportes | Reducir el ancho, abrir el menú superior, mostrar la cápsula inferior y alternar el modo oscuro. Exportar un reporte con campos elegidos y abrir el comprobante PDF. [Layouts](frontend/src/shared/layouts) · [Exportación de usuarios](frontend/src/features/users/reports) · [Comprobante](frontend/src/features/sales/components/InvoiceModal.jsx) |

Para una demostración reproducible, preparar la base de prueba y confirmar por adelantado el rol Cocinero, los datos de stock, las fechas y el SMTP si se va a mostrar recuperación de contraseña. Los cobros, bloqueos, cambios de estado y alertas deben demostrarse con cuentas y registros de prueba.
