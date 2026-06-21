# 📘 MANUAL DE CAPACITACIÓN
## SISTEMA DE GESTIÓN INTEGRAL
### INVERSIONES NELCAMP C.A.

**Versión 1.0 — 2025**
**Documento para todo el personal**

---

## 📋 ÍNDICE

1. [Introducción al Sistema](#1-introducción-al-sistema)
2. [Acceso al Sistema (Login)](#2-acceso-al-sistema-login)
3. [Dashboard — Panel Principal](#3-dashboard--panel-principal)
4. [Gestión de Inventario](#4-gestión-de-inventario)
5. [Registro de Ventas](#5-registro-de-ventas)
6. [Módulo de Proveedores](#6-módulo-de-proveedores)
7. [Reportes (Solo Gerente)](#7-reportes-solo-gerente)
8. [Gestión de Usuarios (Solo Gerente)](#8-gestión-de-usuarios-solo-gerente)
9. [Configuración de Moneda (Tasa de Cambio)](#9-configuración-de-moneda-tasa-de-cambio)
10. [Consejos, Errores Comunes y Soporte](#10-consejos-errores-comunes-y-soporte)

---

## 1. INTRODUCCIÓN AL SISTEMA

### 1.1 ¿Qué es este sistema?

Es una aplicación web diseñada para **digitalizar y profesionalizar** la gestión diaria de **INVERSIONES NELCAMP C.A.** Reemplaza los cuadernos físicos y hojas de Excel con herramientas digitales que se actualizan en tiempo real.

### 1.2 ¿Qué puedo hacer con él?

- ✅ Registrar entrada y salida de mercancía
- ✅ Controlar el inventario disponible
- ✅ Facturar ventas a los clientes
- ✅ Llevar control de **proveedores** (nombre del proveedor, producto, kilos/cestas/sacos, precio de llegada, si ya se le pagó o está pendiente, fecha de llegada)
- ✅ Ver reportes de rentabilidad (solo gerente)
- ✅ Gestionar usuarios del sistema (solo gerente)
- ✅ Ver precios en **Dólares (USD)** y **Bolívares Soberanos (Bs.S.)**

### 1.3 Roles del sistema

| Rol | Acceso | ¿Qué puede hacer? |
|-----|--------|-------------------|
| 👑 **Gerente** | Total | Inventario, Ventas, Proveedores (crear/editar/eliminar), Reportes, Usuarios |
| 👤 **Empleado** | Parcial | Inventario, Ventas, Proveedores (ver y registrar pagos) |

### 1.4 Navegación general

El sistema tiene un **menú lateral izquierdo** con las siguientes opciones:

| Opción | ¿Quién puede verla? |
|--------|---------------------|
| 🏠 Dashboard | Todos |
| 📦 Inventario | Todos |
| 🛒 Ventas | Todos |
| 🚚 Proveedores | Todos |
| 📈 Reportes | Solo Gerente |
| 👥 Usuarios | Solo Gerente |

---

## 2. ACCESO AL SISTEMA (LOGIN)

### 2.1 Cómo ingresar

1. Abra el navegador web (Chrome, Edge, Firefox)
2. Vaya a la dirección que le proporcionó el administrador
3. Aparecerá la **pantalla de inicio de sesión**

### 2.2 La pantalla de Login

La pantalla se divide en dos partes:

- **Lado izquierdo (fondo verde):** Muestra el logo 🥬, el nombre **INVERSIONES NELCAMP C.A.**, una descripción del sistema y estadísticas generales.
- **Lado derecho:** Contiene el formulario para iniciar sesión y las tarjetas de "Acceso rápido" para pruebas.

### 2.3 Credenciales del sistema

| Nombre | Rol | Email | Contraseña |
|--------|-----|-------|------------|
| Juan Rodríguez | 👑 Gerente | gerente@fruteria.com | gerente123 |
| María González | 👤 Empleado | empleado@fruteria.com | emp123 |

> ⚠️ **IMPORTANTE:** Cambie estas contraseñas en el módulo de Usuarios después del primer inicio de sesión.

### 2.4 Método 1 — Inicio de sesión manual

**Paso 1:** Escriba su **correo electrónico** en el campo de texto.

**Paso 2:** Escriba su **contraseña**.

**Paso 3:** Presione el botón **"Iniciar sesión"**.

### 2.5 Método 2 — Acceso rápido (para pruebas)

**Paso 1:** Haga clic en la tarjeta **"Gerente"** o **"Empleado"** ubicadas debajo del formulario.

**Paso 2:** Las credenciales se llenarán automáticamente.

**Paso 3:** Presione **"Iniciar sesión"**.

### 2.6 Cómo cerrar sesión

**Paso 1:** En la esquina **superior derecha** de la pantalla, haga clic en su avatar / foto de perfil (círculo con su inicial).

**Paso 2:** Se abrirá un menú desplegable.

**Paso 3:** Haga clic en **"Cerrar sesión"**.

> 🔒 **RECUERDE:** Siempre cierre sesión cuando termine de usar el sistema, especialmente en computadoras compartidas.

---

## 3. DASHBOARD — PANEL PRINCIPAL

### 3.1 ¿Qué es el Dashboard?

Es la **página principal** que ve inmediatamente después de iniciar sesión. Muestra un resumen visual del estado actual del negocio.

### 3.2 Elementos del Dashboard

**Saludo personalizado:**
- "¡Bienvenido/a, [Nombre]! 👋"
- Fecha actual en español

**Alertas importantes** (aparecen en la parte superior si existen):
- **🔴 Stock CRÍTICO:** Productos con 2 o menos unidades disponibles
- **🟡 Proveedores vencidos:** Facturas de proveedores con más de 30 días sin pagar

**Indicadores (KPIs):** Se muestran 6 tarjetas con números grandes:

| Indicador | ¿Qué significa? | Color |
|-----------|----------------|-------|
| 📈 Ingresos Hoy | Dinero total en ventas del día | Verde |
| 🛒 Ventas Hoy | Número de transacciones del día | Azul |
| ⚠️ Stock Bajo | Productos por debajo del mínimo sugerido | Rojo |
| 🚚 Deuda a Proveedores | Total pendiente por pagar a proveedores | Ámbar |
| 🎫 Ticket Promedio | Promedio de dinero por cada venta | Gris |
| 👥 Clientes Activos | Clientes con compras recientes | Verde |

> 💡 **Nota:** Cada indicador muestra el valor en **USD$** y debajo en **Bs.S.** (Bolívares Soberanos) según la tasa de cambio configurada.

**Gráficas:**

1. **Ventas Últimos 7 Días:** Gráfica de barras que muestra los ingresos diarios de la última semana. Cada barra es un día. Las barras más altas significan más ventas.

2. **Ventas por Categoría:** Gráfica de pastel (donut) que muestra qué categoría genera más ingresos:
   - 🍊 Naranja = Frutas
   - 🥬 Verde = Verduras/Hortalizas
   - 🔵 Azul = Víveres/Secos

**Últimas Ventas:**
- Tabla con las 5 ventas más recientes
- Muestra: N° de venta, fecha, cliente, productos vendidos, total, estado

---

## 4. GESTIÓN DE INVENTARIO

### 4.1 ¿Qué puedo hacer aquí?

- ✅ Ver todos los productos disponibles en la tienda
- ✅ Registrar entrada de nueva mercancía
- ✅ Ajustar el stock manualmente (por conteo, daño, pérdida)
- ✅ Exportar inventario a Excel o PDF
- ✅ Filtrar y buscar productos
- ✅ Recibir alertas de productos con stock bajo

### 4.2 Botones de acción (parte superior)

| Botón | Acción |
|-------|--------|
| 🟢 **Entrada Mercancía** | Abre un formulario para registrar nueva mercancía que llega |
| ⚙️ **Registro Manual** | Abre un formulario para ajustar el stock |
| 📥 **Excel** | Descarga el inventario completo en formato Excel |
| 📄 **PDF** | Descarga el inventario en formato PDF con membrete |

### 4.3 Filtros disponibles

- **Buscar producto:** Escriba el nombre del producto para filtrar la tabla
- **Categoría:** Seleccione "Todas", "Frutas", "Verduras/Hortalizas" o "Víveres/Secos"
- **Solo stock bajo:** Marque esta casilla para ver únicamente los productos que necesitan reposición

### 4.4 La tabla de inventario

La tabla tiene las siguientes columnas:

| Columna | Descripción |
|---------|-------------|
| **Producto** | Nombre del producto + abajo en pequeño la categoría |
| **Unidad** | kg, unidad, bolsa, botella, manojo |
| **Stock** | Cantidad actual disponible (⚠️ aparece en rojo si está por debajo del mínimo) |
| **Mín.** | Mínimo recomendado de inventario |
| **Precio Costo** | Cuánto nos costó comprar el producto (USD + Bs.S.) |
| **Precio Venta** | A cómo lo vendemos al público (USD + Bs.S.) |
| **Margen %** | Porcentaje de ganancia 🟢 Verde si >30% / 🟠 Ámbar si 20-30% / 🔴 Rojo si <20% |
| **Acciones** | Botones: ⬆️ Entrada / ⚙️ Ajuste / 🗑️ Eliminar (solo gerente) |

### 4.5 Cómo registrar Entrada de Mercancía

Use esta opción **cuando llegue nueva mercancía** de un proveedor.

**Pasos:**
1. Haga clic en el botón **"Entrada Mercancía"**
2. En la ventana que aparece, seleccione el **producto** del menú desplegable
3. Escriba la **cantidad** que está ingresando (ej: 10)
4. Opcional: escriba una **nota** (ej: "Compra a Distribuidora El Campo")
5. Presione el botón **"Registrar Entrada"**

✅ El stock del producto se actualizará automáticamente y quedará un registro en la auditoría.

### 4.6 Cómo hacer un Ajuste de Stock

Use esta opción **cuando haya diferencias** por conteo físico, productos dañados o pérdidas.

**Pasos:**
1. Haga clic en el botón **"Registro Manual"**
2. Seleccione el **producto** del menú desplegable
3. Verá el "Stock actual" del producto (solo lectura)
4. Escriba el **nuevo stock** (el número exacto después del ajuste)
5. Seleccione la **razón del ajuste:** Conteo físico, Daño, Pérdida, Otro
6. Opcional: agregue una **nota adicional** (detalles del porqué)
7. Presione **"Actualizar Stock"**

> ⚠️ **Importante:** Queda registrado en la auditoría quién hizo el cambio, cuándo y por qué.

### 4.7 Cómo exportar inventario

**A Excel:**
- Haga clic en el botón **"Excel"**
- El archivo se descarga automáticamente
- Contiene: Producto, Categoría, Stock, Mínimo, Costo, Venta, Margen%

**A PDF:**
- Haga clic en el botón **"PDF"**
- El archivo se descarga automáticamente con membrete de la empresa

### 4.8 Cómo eliminar un producto

> ⚠️ Solo disponible para **Gerente**

En la columna "Acciones", haga clic en el icono 🗑️ (papelera) y confirme la eliminación en la ventana emergente.

---

## 5. REGISTRO DE VENTAS

### 5.1 ¿Qué puedo hacer aquí?

- ✅ Registrar nuevas ventas (facturación)
- ✅ Ver el historial completo de ventas
- ✅ Descargar recibo en PDF con membrete de la empresa
- ✅ Exportar ventas a Excel
- ✅ Filtrar ventas por período

### 5.2 Indicadores superiores

| Indicador | Descripción |
|-----------|-------------|
| 💰 **Total (Hoy/Período)** | Suma de dinero de todas las ventas (USD + Bs.S.) |
| 🛒 **Ventas Registradas** | Número total de transacciones |
| 📊 **Ticket Promedio** | Promedio de dinero por cada venta (USD + Bs.S.) |

### 5.3 Filtros de tiempo

Use los botones para cambiar el período de ventas que se muestra en la tabla:

| Botón | Muestra |
|-------|---------|
| **Hoy** | Solo las ventas del día actual |
| **Últimos 7 días** | Las ventas de los últimos 7 días |
| **Este mes** | Todas las ventas del mes en curso |
| **Todas** | Todas las ventas registradas en el sistema |

También puede **buscar** una venta específica escribiendo en el campo de búsqueda (por nombre de cliente, N° de venta o producto).

### 5.4 La tabla de ventas

| Columna | Descripción |
|---------|-------------|
| **Venta** | Número de identificación (V001, V002, V003...) |
| **Fecha** | Fecha en que se realizó la venta |
| **Cliente** | Nombre del cliente que compró |
| **Productos** | Chips con el nombre del producto y la cantidad (ej: "Manzana Roja × 3") |
| **Total** | Monto total en USD + Bs.S. |
| **Pago** | Tipo de pago (Efectivo) |
| **Estado** | Pagado / Pendiente |
| **Acciones** | 👁️ Ver detalle / 📄 Recibo PDF / ✏️ Editar / 🗑️ Anular |

### 5.5 Cómo registrar una Nueva Venta (paso a paso)

**Paso 1:** Haga clic en el botón verde **"Nueva Venta"**.

**Paso 2 — Seleccionar cliente:**
- Despliegue el menú de clientes
- Seleccione un cliente existente de la lista
- O elija **"➕ Otro / Cliente nuevo"** y escriba el nombre del cliente manualmente

**Paso 3 — Agregar productos al carrito:**
- En la sección "Productos disponibles" verá todos los productos que tienen stock
- Cada producto muestra: nombre, stock disponible y precio
- **Haga clic sobre un producto** para agregarlo al carrito (cada clic suma una unidad)

**Paso 4 — Ajustar cantidades en el carrito:**
- En la tabla del carrito, use los botones **➖** (restar) y **➕** (sumar) para ajustar la cantidad de cada producto
- Para eliminar un producto del carrito, haga clic en **✖️**
- Si la cantidad supera el stock disponible, aparecerá una **alerta roja** indicándolo

> 🔴 **IMPORTANTE:** No se puede vender más de lo disponible en stock. El sistema lo bloquea automáticamente.

**Paso 5 — Verificar total:**
- Al final del carrito verá el **"Total a pagar"** en USD y Bs.S.

**Paso 6 — Registrar la venta:**
- Presione el botón **"Registrar Venta"**

### 5.6 Después de registrar la venta

✅ **¡Venta registrada exitosamente!**

El sistema hace lo siguiente automáticamente:
- Descuenta el stock de cada producto vendido
- Muestra un resumen con el N° de venta y el total

**Opciones después de registrar:**
- 📄 **"Descargar Recibo"** — Genera un PDF con membrete, productos, total y mensaje de agradecimiento
- ➕ **"Nueva Venta"** — Para registrar otra venta
- **"Cerrar"** — Para volver a la lista de ventas

### 5.7 Cómo descargar un Recibo

1. En la tabla de ventas, busque la venta deseada
2. En la columna "Acciones", haga clic en el icono **📄 (Recibo)**
3. El PDF se descargará automáticamente con:
   - Membrete de INVERSIONES NELCAMP C.A.
   - Datos de la venta (N°, fecha, cliente)
   - Lista de productos con cantidades y precios
   - Total destacado en verde
   - Mensaje: "¡Gracias por su compra! Vuelva pronto."

### 5.8 Cómo anular una venta

> ⚠️ Solo disponible para **Gerente**

1. Busque la venta en la tabla
2. Haga clic en el icono 🗑️ (Anular)
3. Confirme la anulación en la ventana emergente

---

## 6. MÓDULO DE PROVEEDORES

### 6.1 ¿Qué es este módulo?

Es el sistema de **control de mercancía recibida de proveedores** que se paga después (a crédito). Funciona como una "cuenta por pagar" a cada proveedor. Aquí se registra toda la información de la mercancía que recibimos y que todavía no hemos pagado completamente.

### 6.2 ¿Qué información se registra por cada recepción?

| Campo | ¿Qué es? | Ejemplo |
|-------|----------|---------|
| 🏢 **Proveedor** | Nombre de la persona o empresa que nos vendió | Distribuidora El Campo C.A. |
| 📦 **Producto** | Nombre del producto que nos dejó | Tomate Rojo |
| ⚖️ **Cantidad** | Cuánto producto recibimos | 50 |
| 📐 **Unidad** | Cómo se mide: **Kilos, Cestas o Sacos** | Kilos |
| 💵 **Precio de llegada** | A cómo nos lo vendió el proveedor (por unidad) | $1.20 |
| 💰 **Total a pagar** | Cantidad × Precio unitario (calculado automáticamente) | $60.00 |
| 📅 **Fecha de llegada** | Cuándo recibimos la mercancía | 15/11/2024 |
| 📝 **Notas** | Observaciones adicionales | "Carga semanal, primera calidad" |
| ✅ **Estado de pago** | Pagado / Parcial / Pendiente | Pendiente |

### 6.3 Indicadores superiores

| Indicador | Descripción |
|-----------|-------------|
| 💰 **Total por Pagar** | Suma de todo lo que debemos a proveedores actualmente |
| 🚚 **Envíos Pendientes** | Número de facturas que no han sido pagadas completamente |
| ⚠️ **Vencidos (>30 días)** | Facturas con más de 30 días desde la llegada sin pagar (solo gerente) |

### 6.4 Filtros disponibles

| Botón | Muestra |
|-------|---------|
| **Todos** | Todos los registros de proveedores |
| **Pendientes** | Solo lo que está pendiente o parcialmente pagado |
| **Pagados** | Solo lo que ya está completamente pagado |
| **Vencidos** | Solo facturas con más de 30 días sin pagar (solo gerente) |

### 6.5 La tabla de proveedores

| Columna | Descripción |
|---------|-------------|
| **Proveedor** | Nombre del proveedor + notas (abajo) |
| **Producto** | Producto recibido |
| **Cantidad** | Ej: "50 kilos", "25 sacos", "15 cestas" |
| **Precio Llegada** | Precio por unidad + tipo de unidad |
| **Total** | Total a pagar con barra de progreso de % pagado |
| **Estado** | 🟢 Pagado / 🔵 Pago Parcial / 🟡 Pendiente |
| **Fecha Llegada** | Cuándo llegó la mercancía |
| **Días** | Días transcurridos desde que llegó |
| **Acciones** | 👁️ Detalle / 💰 Pago / ✏️ Editar / 🗑️ Eliminar |

### 6.6 Cómo registrar una recepción de proveedor

> ⚠️ Solo disponible para **Gerente**

**Pasos:**
1. Haga clic en el botón **"Nuevo Registro"**
2. Complete el campo **"Nombre del Proveedor"** (ej: "Distribuidora El Campo C.A.")
3. Complete el campo **"Producto recibido"** (ej: "Tomate Rojo")
4. Complete la **"Cantidad"** (ej: 50)
5. Seleccione la **"Unidad"** (Kilos, Cestas o Sacos)
6. Complete el **"Precio Unitario"** (ej: 1.20)
7. Seleccione la **"Fecha de llegada"** (por defecto: hoy)
8. Opcional: agregue **"Notas"** sobre la calidad o condiciones
9. Verifique el **"Total a pagar"** que se calcula automáticamente (Cantidad × Precio)
10. Presione **"Registrar Recepción"**

✅ El registro se guarda con estado **"Pendiente"** hasta que se realice el pago.

### 6.7 Cómo registrar un pago a proveedor

**Pasos:**
1. Busque el registro del proveedor en la tabla
2. Haga clic en el icono **💰 (Pago)** en la columna de acciones
3. En la ventana que aparece, revise el resumen:
   - Cliente / Proveedor
   - Producto
   - Total de la factura
   - **Ya pagado** (monto abonado hasta ahora)
   - **Pendiente** (monto que falta por pagar)
4. Escriba el **monto a pagar** (máximo = monto pendiente)
5. Seleccione el **método de pago:** Efectivo o Transferencia
6. Presione **"Registrar Pago"**

✅ El sistema actualiza automáticamente:
   - Aumenta el monto pagado
   - Disminuye el monto pendiente
   - Cambia el estado a "Pagado" (si queda en 0) o "Pago Parcial" (si aún debe)

### 6.8 Cómo ver el detalle de un proveedor

1. En la tabla, haga clic en el icono **👁️ (Detalle)**
2. La ventana de detalle muestra:
   - Información completa del registro
   - **Gráfica de evolución de la deuda** (barras que disminuyen con cada pago)
   - **Historial de pagos** (fecha, monto, método de cada pago realizado)

### 6.9 Cómo eliminar un registro

> ⚠️ Solo disponible para **Gerente**

Haga clic en el icono 🗑️ (Eliminar) y confirme la eliminación.

### 6.10 Cómo exportar a Excel

Haga clic en el botón **"Exportar Excel"**. El archivo contendrá: Proveedor, Producto, Cantidad, Precio, Total, Pagado, Pendiente, Estado, Fecha, Días.

---

## 7. REPORTES (SOLO GERENTE)

> ⚠️ Esta sección solo está disponible para usuarios con rol de **Gerente**. Los empleados no ven esta opción en el menú.

### 7.1 ¿Qué ofrece esta sección?

Es el **centro de inteligencia de negocio**. Permite analizar el rendimiento de la empresa mediante indicadores financieros y gráficas para tomar decisiones informadas.

### 7.2 Filtros disponibles

En la parte superior de la página encontrará:

- **Fecha "Desde" / "Hasta":** Seleccione el período que desea analizar
- **Categoría:** Filtre por "Todas las categorías", "Frutas", "Verduras/Hortalizas" o "Víveres/Secos"
- **Botón Exportar Excel:** Descarga un reporte completo en Excel

### 7.3 Indicadores (KPIs) — 6 tarjetas

| Indicador | Descripción |
|-----------|-------------|
| 📈 **Ingresos** | Total de ventas en el período seleccionado |
| 💵 **Costo** | Cuánto costó comprar la mercancía vendida |
| 📊 **Ganancia** | Ingresos - Costo (la utilidad neta) |
| 📋 **Margen %** | (Ganancia / Ingresos) × 100 |
| 🎫 **Ticket Promedio** | Promedio de dinero por cada venta |
| 🔢 **Transacciones** | Número total de ventas en el período |

### 7.4 Top Productos

**Gráfica de barras horizontal:**
- Muestra los **6 productos** que más ingresos generaron en el período
- Las barras más largas = más ingresos

**Tabla detalle:**
- Ranking del 1 al 6
- Columnas: Producto, Unidades Vendidas, Ingresos, Ganancia, Margen%
- Colores del margen:
  - 🟢 **Verde:** Margen mayor a 40% (excelente)
  - 🟠 **Naranja:** Margen entre 20% y 40% (bueno)
  - 🔴 **Rojo:** Margen menor a 20% (bajo, revisar precios)

### 7.5 Ingresos Diarios

**Gráfica de línea:**
- Muestra la evolución de los ingresos día a día
- La línea verde principal son los ingresos
- La línea gris punteada es el promedio del período
- Permite identificar días buenos y malos

### 7.6 Distribución por Categoría

**Gráfica de pastel:**
- Muestra qué porcentaje de los ingresos viene de cada categoría
- 🍊 Naranja = Frutas
- 🥬 Verde = Verduras/Hortalizas
- 🔵 Azul = Víveres/Secos

**Tabla resumen:**
- Categoría, Ingresos, % del Total

### 7.7 Estado de Proveedores

**Resumen (4 tarjetas):**
- Total Facturado, Pagado, Pendiente, % Pagado

**Tabla detallada:**
- Proveedor, Producto, Cantidad, Total, Pagado, Pendiente, Días desde llegada

### 7.8 Cómo exportar Reporte Completo a Excel

1. Configure los filtros de fecha y categoría
2. Haga clic en el botón **"Exportar Excel"**
3. El archivo se descarga automáticamente y contiene **5 hojas:**
   - 📋 **Resumen:** KPIs principales del período
   - 📝 **Detalle Ventas:** Cada venta individual con fecha, cliente, productos, total
   - 🏆 **Top Productos:** Ranking de productos más vendidos
   - 🚚 **Proveedores:** Estado de cada proveedor
   - 📅 **Análisis Diario:** Ingresos por día

---

## 8. GESTIÓN DE USUARIOS (SOLO GERENTE)

> ⚠️ Esta sección solo está disponible para el **Gerente**. Los empleados no ven esta opción en el menú.

### 8.1 ¿Qué puedo hacer aquí?

- ✅ Ver todos los usuarios registrados en el sistema
- ✅ Crear nuevos usuarios
- ✅ Cambiar el rol de un usuario (Gerente o Empleado)
- ✅ Activar o desactivar usuarios
- ✅ Cambiar contraseñas
- ✅ Eliminar usuarios

### 8.2 Indicadores

| Indicador | Descripción |
|-----------|-------------|
| 🛡️ **Total Usuarios** | Número de cuentas creadas en el sistema |
| ✅ **Usuarios Activos** | Cuentas que están habilitadas para iniciar sesión |

### 8.3 La tabla de usuarios

| Columna | Descripción |
|---------|-------------|
| **Usuario** | Avatar (inicial) + Nombre completo |
| **Correo** | Email del usuario |
| **Rol** | Selector: 👑 Gerente (verde) / 👤 Empleado (gris) |
| **Estado** | Botón: 🟢 Activo / 🔴 Inactivo |
| **Última Actividad** | Cuándo se conectó por última vez (ej: "Hace 5 min", "Hace 2 h") |
| **Acciones** | 🔑 Cambiar contraseña / 🗑️ Eliminar |

### 8.4 Cómo crear un nuevo usuario

**Pasos:**
1. Haga clic en el botón **"Nuevo Usuario"**
2. Complete:
   - **Nombre completo** (ej: "Ana Martínez")
   - **Correo electrónico** (ej: "ana@fruteria.com")
   - Seleccione el **Rol:** "Gerente" o "Empleado"
3. La **contraseña inicial** se genera automáticamente
   - Puede hacer clic en el botón 🔄 para generar una nueva
   - Presione **"Ver"** para mostrar la contraseña en texto claro
4. Presione **"Registrar Usuario"**

> 🔑 **IMPORTANTE:** La contraseña solo se muestra una vez en pantalla. Debe comunicarla al usuario de forma segura (en persona, por teléfono o por mensaje directo).

### 8.5 Cómo cambiar el rol de un usuario

1. En la tabla, ubique la columna **"Rol"**
2. Haga clic en el selector (parece un badge verde o gris)
3. Seleccione **"Gerente"** o **"Empleado"**
4. El cambio es inmediato

> ⚠️ No se puede cambiar el rol del usuario que está actualmente en sesión.

### 8.6 Cómo activar o desactivar un usuario

1. En la columna **"Estado"**, haga clic en el botón
2. Cambia automáticamente entre:
   - 🟢 **Activo** — El usuario puede iniciar sesión
   - 🔴 **Inactivo** — El usuario NO puede iniciar sesión (pero sus datos se conservan)

### 8.7 Cómo cambiar la contraseña de un usuario

**Pasos:**
1. Haga clic en el icono **🔑** en la columna de acciones
2. En la ventana que aparece, complete:
   - **Contraseña actual**
   - **Nueva contraseña** (mínimo 8 caracteres)
   - **Confirmar nueva contraseña** (debe coincidir con la anterior)
3. Presione **"Actualizar"**

### 8.8 Cómo eliminar un usuario

1. Haga clic en el icono **🗑️** en la columna de acciones
2. Confirme la eliminación en la ventana emergente

> ⚠️ **No se puede eliminar a sí mismo.** Si intenta eliminar su propio usuario, el sistema mostrará un mensaje de advertencia.

---

## 9. CONFIGURACIÓN DE MONEDA (TASA DE CAMBIO)

### 9.1 ¿Cómo funciona la moneda en el sistema?

Todos los montos en el sistema se manejan en **Dólares americanos (USD)** como moneda base. Adicionalmente, el sistema **convierte automáticamente** a **Bolívares Soberanos (Bs.S.)** usando la tasa de cambio que usted configure.

En cada pantalla verá los montos mostrados así:
- **$50.00** (USD) y debajo en pequeño **Bs.S. 2.500,00**

### 9.2 Dónde se aplica la tasa de cambio

La tasa se aplica en **todas las pantallas del sistema:**
- **Dashboard:** KPIs de ingresos, deuda a proveedores
- **Inventario:** Precios de costo y venta
- **Ventas:** Totales de cada venta y carrito
- **Proveedores:** Todos los montos (total, pagado, pendiente)
- **Reportes:** Todos los indicadores financieros

### 9.3 Cómo cambiar la tasa de cambio

**Pasos:**
1. En la parte **superior derecha** de la pantalla (junto a su perfil), busque el indicador que dice: **"1 USD = X.XX Bs.S."**
2. **Haga clic** sobre ese indicador
3. Se abrirá un pequeño recuadro con un campo para editar la tasa
4. Escriba la **nueva tasa de cambio** (ejemplo: si 1 USD = 50 Bs.S., escriba "50")
5. La tasa se **guarda automáticamente**
6. Abajo verá un ejemplo en vivo para confirmar: "Ejemplo: $1.00 / Bs.S. 50,00"

> 💡 **RECOMENDACIÓN:** Actualice la tasa de cambio al inicio de cada jornada laboral, ya que en Venezuela la tasa puede variar diariamente.

---

## 10. CONSEJOS, ERRORES COMUNES Y SOPORTE

### 10.1 ✅ Recomendaciones para el uso diario

1. **Registre las entradas de mercancía inmediatamente** cuando llegue un proveedor. No lo deje para después.

2. **Registre las ventas en el momento** de recibir el pago. Así evita confusiones y errores de caja.

3. **Haga conteos físicos periódicos** (semanal o quincenal) y ajuste el inventario del sistema si hay diferencias.

4. **Revise el Dashboard cada mañana** al iniciar su jornada para ver:
   - Si hay productos con stock bajo que necesitan reposición
   - Si hay proveedores con facturas vencidas por pagar

5. **Mantenga la tasa de cambio actualizada** al inicio de cada día (ver sección 9).

6. **Use el filtro de "Solo stock bajo"** en el inventario para saber rápidamente qué productos necesita comprar.

### 10.2 ❌ Errores comunes y cómo solucionarlos

| Error | Causa probable | Solución |
|-------|---------------|----------|
| **No aparece un producto en la venta** | El producto tiene stock 0 o está por debajo del mínimo | Verifique el stock en Inventario y registre una entrada de mercancía |
| **No puedo vender una cantidad** | Está intentando vender más de lo disponible | Revise el stock actual y ajuste la cantidad |
| **Los montos en Bs.S. están incorrectos** | La tasa de cambio no está actualizada | Cambie la tasa en el indicador superior derecho |
| **No encuentro un cliente en la lista** | Es un cliente nuevo que aún no está registrado | Seleccione "Otro / Cliente nuevo" y escriba el nombre |
| **Olvidé mi contraseña** | — | Solicite al gerente que le cambie la contraseña en el módulo de Usuarios |
| **El sistema no me deja entrar** | Su cuenta puede estar inactiva | Contacte al gerente para que reactive su usuario |
| **No veo una opción en el menú** | Su rol de empleado no tiene acceso a esa sección | Contacte al gerente si necesita acceso |

### 10.3 🔐 Normas de seguridad

1. **No comparta su contraseña** con ningún compañero. Cada usuario debe tener su propia cuenta.

2. **Cierre sesión** cuando termine de usar el sistema, especialmente en computadoras compartidas.

3. **No preste su sesión** a otro empleado para que haga registros. Cada acción queda registrada con el usuario que la realizó.

4. **Si sospecha que alguien usó su cuenta sin autorización**, cambie la contraseña inmediatamente y reporte al gerente.

5. **El gerente debe revisar periódicamente** la actividad de los usuarios para garantizar el buen uso del sistema.

### 10.4 🆘 Soporte técnico

Si encuentra algún problema técnico o tiene dudas sobre el funcionamiento del sistema:

1. **Contacte al Gerente** del sistema
2. Explique claramente:
   - ¿Qué estaba haciendo cuando ocurrió el problema?
   - ¿Qué mensaje de error apareció (si alguno)?
   - ¿En qué pantalla o sección ocurrió?

---

## 📝 HOJA DE REGISTRO DE CAPACITACIÓN

*Entregar a cada empleado después de la capacitación*

| Información | Datos |
|-------------|-------|
| Nombre del empleado | |
| Fecha de capacitación | |
| Capacitador | |
| Rol en el sistema | ☐ Gerente ☐ Empleado |

**Marque las secciones que comprendió:**
- ☐ Introducción y conceptos generales
- ☐ Inicio de sesión y cierre de sesión
- ☐ Dashboard e indicadores
- ☐ Gestión de Inventario (entradas y ajustes)
- ☐ Registro de Ventas
- ☐ Módulo de Proveedores
- ☐ Configuración de moneda y tasa de cambio
- ☐ Normas de seguridad

**Firma del empleado:** _________________________

**Firma del capacitador:** ______________________

---

*Fin del Manual de Capacitación*

---

**INVERSIONES NELCAMP C.A.**
Sistema de Gestión Integral
Versión 1.0 — 2025
Documento para uso interno
