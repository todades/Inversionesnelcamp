import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_DATA } from '../context/AuthContext';
import { formatCurrency, formatDate } from './calculations';
import type { Product, Sale, ProviderEntry } from '../types';

// Función reutilizable para el membrete
function addMembrete(
  doc: jsPDF,
  titulo: string,
  opts?: { showDate?: boolean }
): number {
  const { showDate = true } = opts || {};
  const pageWidth = doc.internal.pageSize.getWidth();

  // Barra verde superior
  doc.setFillColor(22, 163, 74); // green-600
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Título de la empresa
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(COMPANY_DATA.name, 14, 14);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistema Digital', 14, 21);

  // Fecha a la derecha
  if (showDate) {
    doc.setFontSize(9);
    const fecha = new Date().toLocaleDateString('es-MX', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    doc.text(`Emitido: ${fecha}`, pageWidth - 14, 20, { align: 'right' });
  }

  // Barra info gris
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 28, pageWidth, 14, 'F');

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.text(
    `${COMPANY_DATA.location} · ${COMPANY_DATA.phone} · Propietario: ${COMPANY_DATA.owner}`,
    14,
    36
  );

  // Línea divisoria
  doc.setDrawColor(22, 163, 74);
  doc.setLineWidth(0.5);
  doc.line(14, 46, pageWidth - 14, 46);

  // Título del documento
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(titulo, 14, 54);

  return 62;
}

// Exportar PDF de Inventario
export function exportInventoryPDF(products: Product[], filename?: string): void {
  const doc = new jsPDF();
  const startY = addMembrete(doc, 'Reporte de Inventario');

  const tableData = products.map(p => [
    p.name,
    p.categoryName,
    p.unit,
    String(p.stock),
    String(p.minStock),
    formatCurrency(p.costPrice),
    formatCurrency(p.salePrice),
    `${(((p.salePrice - p.costPrice) / p.salePrice) * 100).toFixed(1)}%`
  ]);

  autoTable(doc, {
    head: [['Producto', 'Categoría', 'Unidad', 'Stock', 'Mín.', 'Costo', 'Venta', 'Margen%']],
    body: tableData,
    startY,
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: 255,
      fontSize: 8,
      fontStyle: 'bold'
    },
    bodyStyles: { fontSize: 8 },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    didParseCell: (data) => {
      // Stock bajo en rojo
      if (data.section === 'body' && data.column.index === 3) {
        const product = products[data.row.index];
        if (product.stock <= product.minStock) {
          data.cell.styles.fillColor = [254, 226, 226];
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });

  // Pie de página
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setTextColor(148, 163, 184);
  doc.setFontSize(7);
  doc.text('Documento Confidencial - Frutería La Cosecha', 14, pageHeight - 8);

  const finalName = filename || `Inventario_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(finalName);
}

// Exportar recibo de venta PDF
export function exportSaleReceiptPDF(sale: Sale, vendedor?: string): void {
  const doc = new jsPDF();
  const startY = addMembrete(doc, 'Recibo de Venta');

  const pageWidth = doc.internal.pageSize.getWidth();

  // Información de la venta
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Venta #: ${sale.id}`, 14, startY + 2);
  doc.text(`Fecha: ${formatDate(sale.date)}`, 14, startY + 8);
  doc.text(`Cliente: ${sale.customer}`, 14, startY + 14);
  if (vendedor) {
    doc.text(`Vendedor: ${vendedor}`, 14, startY + 20);
  }
  doc.text(`Tipo de pago: ${sale.paymentType === 'efectivo' ? 'Efectivo' : 'Crédito'}`, pageWidth / 2, startY + 2);
  doc.text(`Estado: ${sale.status === 'pagado' ? 'Pagado' : 'Pendiente'}`, pageWidth / 2, startY + 8);

  // Tabla de items
  autoTable(doc, {
    head: [['Producto', 'Cant.', 'Precio Unit.', 'Subtotal']],
    body: sale.items.map(item => [
      item.productName,
      String(item.quantity),
      formatCurrency(item.unitPrice),
      formatCurrency(item.subtotal)
    ]),
    startY: startY + 28,
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: 255,
      fontSize: 9
    },
    bodyStyles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 250, 252] }
  });

  // Total destacado
  const finalY = (doc as any).lastAutoTable.finalY + 8;
  doc.setFillColor(220, 252, 231);
  doc.rect(pageWidth - 80, finalY - 2, 66, 12, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(`TOTAL: ${formatCurrency(sale.total)}`, pageWidth - 18, finalY + 6, { align: 'right' });

  // Mensaje de agradecimiento
  const msgY = finalY + 25;
  doc.setTextColor(22, 163, 74);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.text('¡Gracias por su compra! Vuelva pronto.', pageWidth / 2, msgY, { align: 'center' });

  doc.save(`Recibo_${sale.id}.pdf`);
}

// Exportar reporte de ventas PDF
export function exportSalesReportPDF(
  sales: Sale[],
  filters: { startDate: string; endDate: string },
  filename?: string
): void {
  const doc = new jsPDF();
  const startY = addMembrete(doc, 'Reporte de Ventas');

  // Período
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9);
  doc.text(`Período: ${formatDate(filters.startDate)} al ${formatDate(filters.endDate)}`, 14, startY + 5);

  // KPIs
  const total = sales.reduce((s, v) => s + v.total, 0);
  const count = sales.length;
  const avg = count > 0 ? total / count : 0;

  const kpiY = startY + 14;
  doc.setFillColor(240, 253, 244);
  doc.rect(14, kpiY, 55, 18, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL INGRESOS', 18, kpiY + 6);
  doc.setFontSize(12);
  doc.text(formatCurrency(total), 18, kpiY + 14);

  doc.setFillColor(239, 246, 255);
  doc.rect(72, kpiY, 55, 18, 'F');
  doc.setTextColor(29, 78, 216);
  doc.setFontSize(8);
  doc.text('N° VENTAS', 76, kpiY + 6);
  doc.setFontSize(12);
  doc.text(String(count), 76, kpiY + 14);

  doc.setFillColor(248, 250, 252);
  doc.rect(130, kpiY, 55, 18, 'F');
  doc.setTextColor(71, 85, 105);
  doc.setFontSize(8);
  doc.text('TICKET PROM.', 134, kpiY + 6);
  doc.setFontSize(12);
  doc.text(formatCurrency(avg), 134, kpiY + 14);

  // Tabla de ventas
  autoTable(doc, {
    head: [['Fecha', 'Cliente', 'Productos', 'Total', 'Pago', 'Estado']],
    body: sales.map(s => [
      formatDate(s.date),
      s.customer,
      s.items.map(i => `${i.productName}×${i.quantity}`).join(', '),
      formatCurrency(s.total),
      s.paymentType,
      s.status
    ]),
    startY: kpiY + 28,
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: 255,
      fontSize: 8
    },
    bodyStyles: { fontSize: 7 },
    alternateRowStyles: { fillColor: [240, 253, 244] }
  });

  const finalName = filename || `Reporte_Ventas_${filters.startDate}_${filters.endDate}.pdf`;
  doc.save(finalName);
}

// Exportar reporte de proveedores PDF
export function exportProvidersReportPDF(providers: ProviderEntry[], filename?: string): void {
  const doc = new jsPDF();
  const startY = addMembrete(doc, 'Reporte de Proveedores');

  const totalFacturado = providers.reduce((s, p) => s + p.totalAmount, 0);
  const totalPagado = providers.reduce((s, p) => s + p.amountPaid, 0);
  const totalPendiente = providers.reduce((s, p) => s + p.amountPending, 0);

  // KPIs
  const kpiY = startY + 8;
  doc.setFillColor(254, 243, 199);
  doc.rect(14, kpiY, 58, 18, 'F');
  doc.setTextColor(180, 83, 9);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('TOTAL FACTURADO', 18, kpiY + 6);
  doc.setFontSize(11);
  doc.text(formatCurrency(totalFacturado), 18, kpiY + 14);

  doc.setFillColor(220, 252, 231);
  doc.rect(76, kpiY, 58, 18, 'F');
  doc.setTextColor(21, 128, 61);
  doc.setFontSize(8);
  doc.text('TOTAL PAGADO', 80, kpiY + 6);
  doc.setFontSize(11);
  doc.text(formatCurrency(totalPagado), 80, kpiY + 14);

  doc.setFillColor(254, 226, 226);
  doc.rect(138, kpiY, 58, 18, 'F');
  doc.setTextColor(185, 28, 28);
  doc.setFontSize(8);
  doc.text('PENDIENTE', 142, kpiY + 6);
  doc.setFontSize(11);
  doc.text(formatCurrency(totalPendiente), 142, kpiY + 14);

  autoTable(doc, {
    head: [['Proveedor', 'Producto', 'Cant.', 'Total', 'Pagado', 'Pendiente', 'Llegada', 'Días']],
    body: providers.map(p => {
      const days = Math.floor(
        (new Date().getTime() - new Date(p.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)
      );
      return [
        p.providerName,
        p.productName,
        `${p.quantity} ${p.unit}`,
        formatCurrency(p.totalAmount),
        formatCurrency(p.amountPaid),
        formatCurrency(p.amountPending),
        formatDate(p.arrivalDate),
        String(days)
      ];
    }),
    startY: kpiY + 28,
    headStyles: {
      fillColor: [22, 163, 74],
      textColor: 255,
      fontSize: 8
    },
    bodyStyles: { fontSize: 7 },
    alternateRowStyles: { fillColor: [240, 253, 244] },
    didParseCell: (data) => {
      if (data.section === 'body') {
        const prov = providers[data.row.index];
        const days = Math.floor(
          (new Date().getTime() - new Date(prov.arrivalDate).getTime()) / (1000 * 60 * 60 * 24)
        );
        if (data.column.index === 7 && days > 30) {
          data.cell.styles.fillColor = [254, 202, 202];
          data.cell.styles.textColor = [185, 28, 28];
          data.cell.styles.fontStyle = 'bold';
        }
      }
    }
  });

  const finalName = filename || `Reporte_Proveedores_${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(finalName);
}

// ============================================================
// GENERAR MANUAL DE CAPACITACIÓN COMPLETO EN PDF
// ============================================================
export function exportManualPDF(): void {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ========== HOJA 1: PORTADA ==========
  // Fondo verde degradado
  doc.setFillColor(22, 163, 74);
  doc.rect(0, 0, pageWidth, pageHeight, 'F');

  doc.setFillColor(21, 128, 61);
  doc.rect(0, 0, pageWidth, pageHeight * 0.4, 'F');

  // Círculo decorativo
  doc.setFillColor(255, 255, 255);
  doc.setGState(new (doc as any).GState({ opacity: 0.05 }));
  doc.circle(pageWidth - 50, 80, 100, 'F');
  doc.circle(-30, pageHeight - 50, 80, 'F');
  doc.setGState(new (doc as any).GState({ opacity: 1 }));

  // Icono 🥬 como texto grande
  doc.setFontSize(48);
  doc.setTextColor(255, 255, 255);
  doc.text('🥬', pageWidth / 2, 70, { align: 'center' });

  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('MANUAL DE CAPACITACIÓN', pageWidth / 2, 95, { align: 'center' });

  doc.setFontSize(16);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistema de Gestión Integral', pageWidth / 2, 110, { align: 'center' });

  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('INVERSIONES NELCAMP C.A.', pageWidth / 2, 135, { align: 'center' });

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Versión 1.0 — 2025', pageWidth / 2, 155, { align: 'center' });
  doc.setFontSize(10);
  doc.text('Documento para todo el personal', pageWidth / 2, 168, { align: 'center' });

  // ========== HOJA 2: TABLA DE CONTENIDO ==========
  doc.addPage();

  // Membrete pequeño
  doc.setFillColor(22, 163, 74);
  doc.rect(0, 0, pageWidth, 12, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text('INVERSIONES NELCAMP C.A. — Manual de Capacitación', 14, 8);
  doc.setFontSize(7);
  doc.text('Versión 1.0', pageWidth - 14, 8, { align: 'right' });

  doc.setTextColor(22, 163, 74);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Índice de Contenido', 14, 28);

  const sections = [
    { n: '1', t: 'Introducción al Sistema' },
    { n: '2', t: 'Acceso al Sistema (Login)' },
    { n: '3', t: 'Dashboard — Panel Principal' },
    { n: '4', t: 'Gestión de Inventario' },
    { n: '5', t: 'Registro de Ventas' },
    { n: '6', t: 'Módulo de Proveedores' },
    { n: '7', t: 'Reportes (Solo Gerente)' },
    { n: '8', t: 'Gestión de Usuarios (Solo Gerente)' },
    { n: '9', t: 'Configuración de Moneda (Tasa de Cambio)' },
    { n: '10', t: 'Consejos, Errores Comunes y Soporte' },
  ];

  doc.setFontSize(10);
  sections.forEach((s, i) => {
    const y = 42 + i * 10;
    doc.setFillColor(240, 253, 244);
    doc.rect(14, y - 3.5, pageWidth - 28, 8, i % 2 === 0 ? 'F' : '');
    doc.setTextColor(22, 163, 74);
    doc.setFont('helvetica', 'bold');
    doc.text(s.n + '.', 18, y + 2);
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'normal');
    doc.text(s.t, 28, y + 2);
  });

  // ========== HOJAS DE CONTENIDO ==========
  const fullContent = [
    {
      title: '1. Introducción al Sistema',
      body: [
        { type: 'text', content: '¿Qué es este sistema? Es una aplicación web diseñada para digitalizar y profesionalizar la gestión diaria de INVERSIONES NELCAMP C.A. Reemplaza los cuadernos físicos y hojas de Excel con herramientas digitales en tiempo real.' },
        { type: 'sub', content: '¿Qué puedo hacer con él?' },
        { type: 'bullet', content: 'Registrar entrada y salida de mercancía' },
        { type: 'bullet', content: 'Controlar el inventario disponible' },
        { type: 'bullet', content: 'Facturar ventas a los clientes' },
        { type: 'bullet', content: 'Llevar control de PROVEEDORES (nombre, producto, kilos/cestas/sacos, precio de llegada, estado de pago, fecha de llegada)' },
        { type: 'bullet', content: 'Ver reportes de rentabilidad (solo gerente)' },
        { type: 'bullet', content: 'Gestionar usuarios del sistema (solo gerente)' },
        { type: 'bullet', content: 'Ver precios en Dólares (USD) y Bolívares Soberanos (Bs.S.)' },
        { type: 'sub', content: 'Roles del sistema' },
        { type: 'table', headers: ['Rol', 'Acceso', '¿Qué puede hacer?'], rows: [
          ['Gerente', 'Total', 'Todo: Inventario, Ventas, Proveedores, Reportes, Usuarios'],
          ['Empleado', 'Parcial', 'Inventario, Ventas, Proveedores (ver y pagar)']
        ]},
      ]
    },
    {
      title: '2. Acceso al Sistema (Login)',
      body: [
        { type: 'sub', content: 'Pasos para ingresar:' },
        { type: 'step', content: '1. Abra el navegador web (Chrome, Edge, Firefox)' },
        { type: 'step', content: '2. Vaya a la dirección que le proporcionó el administrador' },
        { type: 'step', content: '3. Aparecerá la pantalla de inicio de sesión' },
        { type: 'sub', content: 'Credenciales del sistema' },
        { type: 'table', headers: ['Nombre', 'Rol', 'Email', 'Contraseña'], rows: [
          ['Juan Rodríguez', 'Gerente', 'gerente@fruteria.com', 'gerente123'],
          ['María González', 'Empleado', 'empleado@fruteria.com', 'emp123']
        ]},
        { type: 'warning', content: 'Cambie estas contraseñas en el módulo de Usuarios después del primer inicio de sesión.' },
        { type: 'sub', content: 'Método 1 — Inicio manual' },
        { type: 'step', content: '1. Escriba su correo electrónico en el campo de texto' },
        { type: 'step', content: '2. Escriba su contraseña' },
        { type: 'step', content: '3. Presione el botón "Iniciar sesión"' },
        { type: 'sub', content: 'Método 2 — Acceso rápido (prueba)' },
        { type: 'step', content: '1. Haga clic en la tarjeta "Gerente" o "Empleado"' },
        { type: 'step', content: '2. Las credenciales se llenarán automáticamente' },
        { type: 'step', content: '3. Presione "Iniciar sesión"' },
        { type: 'sub', content: 'Cómo cerrar sesión' },
        { type: 'step', content: '1. En la esquina superior derecha, haga clic en su avatar/foto de perfil' },
        { type: 'step', content: '2. Se abrirá un menú desplegable' },
        { type: 'step', content: '3. Haga clic en "Cerrar sesión"' },
        { type: 'danger', content: 'Siempre cierre sesión cuando termine, especialmente en computadoras compartidas.' },
      ]
    },
    {
      title: '3. Dashboard — Panel Principal',
      body: [
        { type: 'text', content: 'Es la página principal que ve al ingresar. Muestra un resumen visual del estado del negocio.' },
        { type: 'sub', content: 'Elementos del Dashboard' },
        { type: 'step', content: 'Saludo personalizado: "¡Bienvenido/a, [Nombre]! 👋" con la fecha actual' },
        { type: 'step', content: 'Alertas: Stock CRÍTICO (≤2 unidades) y Proveedores vencidos (>30 días sin pagar)' },
        { type: 'sub', content: 'Indicadores (KPIs)' },
        { type: 'bullet', content: '📈 Ingresos Hoy — Dinero total en ventas del día' },
        { type: 'bullet', content: '🛒 Ventas Hoy — Número de transacciones del día' },
        { type: 'bullet', content: '⚠️ Stock Bajo — Productos por debajo del mínimo' },
        { type: 'bullet', content: '🚚 Deuda a Proveedores — Total pendiente por pagar' },
        { type: 'bullet', content: '🎫 Ticket Promedio — Promedio por cada venta' },
        { type: 'bullet', content: '👥 Clientes Activos — Clientes con compras recientes' },
        { type: 'text', content: 'Cada indicador muestra el valor en USD$ y debajo en Bs.S. según la tasa configurada.' },
        { type: 'sub', content: 'Gráficas' },
        { type: 'bullet', content: 'Ventas Últimos 7 Días — Gráfica de barras con ingresos diarios' },
        { type: 'bullet', content: 'Ventas por Categoría — Gráfica de pastel (Frutas/Verduras/Víveres)' },
        { type: 'sub', content: 'Últimas Ventas' },
        { type: 'text', content: 'Tabla con las 5 ventas más recientes: N° venta, fecha, cliente, productos, total, estado.' },
      ]
    },
    {
      title: '4. Gestión de Inventario',
      body: [
        { type: 'text', content: 'Aquí puede ver todos los productos, registrar entradas de mercancía, ajustar stock manualmente, y exportar a Excel o PDF.' },
        { type: 'sub', content: 'Botones de acción' },
        { type: 'bullet', content: '🟢 "Entrada Mercancía" — Registrar nueva mercancía que llega' },
        { type: 'bullet', content: '⚙️ "Registro Manual" — Ajustar stock por conteo, daño o pérdida' },
        { type: 'bullet', content: '📥 "Excel" — Descargar inventario en Excel' },
        { type: 'bullet', content: '📄 "PDF" — Descargar inventario en PDF' },
        { type: 'sub', content: 'Filtros' },
        { type: 'bullet', content: 'Buscar producto por nombre' },
        { type: 'bullet', content: 'Filtrar por categoría (Frutas, Verduras, Víveres)' },
        { type: 'bullet', content: 'Toggle "Solo stock bajo" para ver solo productos a reponer' },
        { type: 'sub', content: 'Columnas de la tabla' },
        { type: 'table', headers: ['Columna', 'Descripción'], rows: [
          ['Producto', 'Nombre + Categoría'],
          ['Unidad', 'kg, unidad, bolsa, botella, manojo'],
          ['Stock', 'Cantidad actual (rojo si está bajo)'],
          ['Mín.', 'Mínimo recomendado'],
          ['Precio Costo', 'Lo que costó comprarlo'],
          ['Precio Venta', 'A cómo se vende'],
          ['Margen %', 'Verde >30%, Ámbar 20-30%, Rojo <20%'],
          ['Acciones', '⬆️ Entrada / ⚙️ Ajuste / 🗑️ Eliminar']
        ]},
        { type: 'sub', content: 'Registrar Entrada de Mercancía' },
        { type: 'step', content: '1. Haga clic en "Entrada Mercancía"' },
        { type: 'step', content: '2. Seleccione el producto y escriba la cantidad' },
        { type: 'step', content: '3. Opcional: agregue una nota' },
        { type: 'step', content: '4. Presione "Registrar Entrada"' },
        { type: 'tip', content: 'El stock se actualiza automáticamente y queda registrado en la auditoría.' },
        { type: 'sub', content: 'Hacer un Ajuste de Stock' },
        { type: 'step', content: '1. Haga clic en "Registro Manual"' },
        { type: 'step', content: '2. Seleccione el producto, escriba el nuevo stock' },
        { type: 'step', content: '3. Seleccione la razón: Conteo / Daño / Pérdida / Otro' },
        { type: 'step', content: '4. Presione "Actualizar Stock"' },
      ]
    },
    {
      title: '5. Registro de Ventas',
      body: [
        { type: 'text', content: 'Permite registrar nuevas ventas, ver el historial, descargar recibos en PDF y exportar a Excel.' },
        { type: 'sub', content: 'Registrar una Nueva Venta' },
        { type: 'step', content: '1. Haga clic en "Nueva Venta"' },
        { type: 'step', content: '2. Seleccione el cliente (o escriba "Otro / Cliente nuevo")' },
        { type: 'step', content: '3. Agregue productos haciendo clic en cada uno' },
        { type: 'step', content: '4. Ajuste cantidades con los botones ➖ y ➕' },
        { type: 'step', content: '5. Revise el total y presione "Registrar Venta"' },
        { type: 'tip', content: '✅ El stock se descuenta automáticamente. Puede descargar el recibo en PDF.' },
        { type: 'danger', content: 'No se puede vender más de lo disponible en stock. Aparecerá una alerta roja.' },
        { type: 'sub', content: 'Filtros de tiempo' },
        { type: 'text', content: 'Puede filtrar las ventas por: Hoy, Últimos 7 días, Este mes, o Todas.' },
        { type: 'sub', content: 'Columnas de la tabla' },
        { type: 'table', headers: ['Columna', 'Descripción'], rows: [
          ['Venta', 'N° de identificación (V001, V002...)'],
          ['Fecha', 'Fecha de la venta'],
          ['Cliente', 'Nombre del cliente'],
          ['Productos', 'Chips con nombre × cantidad'],
          ['Total', 'Monto en USD + Bs.S.'],
          ['Pago', 'Efectivo'],
          ['Estado', 'Pagado / Pendiente'],
          ['Acciones', '👁️ Ver / 📄 Recibo / ✏️ Editar / 🗑️ Anular']
        ]},
      ]
    },
    {
      title: '6. Módulo de Proveedores',
      body: [
        { type: 'text', content: 'Lleva el control de la mercancía recibida de proveedores que se paga después. Es una "cuenta por pagar" a cada proveedor.' },
        { type: 'sub', content: 'Campos que se registran' },
        { type: 'table', headers: ['Campo', 'Ejemplo', 'Significado'], rows: [
          ['Nombre del Proveedor', 'Distribuidora El Campo C.A.', 'Quién nos vendió'],
          ['Producto', 'Tomate Rojo', 'Qué producto nos dejó'],
          ['Cantidad', '50', 'Cuánto recibimos'],
          ['Unidad', 'Kilos / Cestas / Sacos', 'Cómo se mide'],
          ['Precio de llegada', '$1.20 por kilo', 'A cómo nos lo dejó'],
          ['Total a pagar', '$60.00', 'Monto total de la factura'],
          ['Fecha de llegada', '15/11/2024', 'Cuándo llegó'],
          ['Estado', 'Pendiente', 'Pagado / Parcial / Pendiente']
        ]},
        { type: 'sub', content: 'Registrar recepción (solo gerente)' },
        { type: 'step', content: '1. Haga clic en "Nuevo Registro"' },
        { type: 'step', content: '2. Complete: Proveedor, Producto, Cantidad, Unidad, Precio, Fecha' },
        { type: 'step', content: '3. Verá el "Total a pagar" calculado automáticamente' },
        { type: 'step', content: '4. Presione "Registrar Recepción"' },
        { type: 'sub', content: 'Registrar pago a proveedor' },
        { type: 'step', content: '1. Busque el registro y haga clic en 💰 (Pago)' },
        { type: 'step', content: '2. Revise el resumen (Total, Ya pagado, Pendiente)' },
        { type: 'step', content: '3. Escriba el monto y seleccione método (Efectivo/Transferencia)' },
        { type: 'step', content: '4. Presione "Registrar Pago"' },
        { type: 'tip', content: 'El sistema actualiza automáticamente: pct. pagado, pendiente y estado.' },
        { type: 'sub', content: 'Indicadores' },
        { type: 'text', content: '💰 Total por Pagar | 🚚 Envíos Pendientes | ⚠️ Vencidos (>30 días) — solo gerente' },
        { type: 'sub', content: 'Filtros' },
        { type: 'text', content: 'Todos / Pendientes / Pagados / Vencidos' },
      ]
    },
    {
      title: '7. Reportes (Solo Gerente)',
      body: [
        { type: 'warning', content: 'Esta sección solo está disponible para usuarios con rol de Gerente.' },
        { type: 'text', content: 'Es el centro de inteligencia de negocio. Muestra indicadores financieros y gráficas para tomar decisiones.' },
        { type: 'sub', content: 'Filtros' },
        { type: 'bullet', content: 'Período: seleccione fecha desde / hasta' },
        { type: 'bullet', content: 'Categoría: Todas, Frutas, Verduras, Víveres' },
        { type: 'sub', content: 'KPIs (6 indicadores)' },
        { type: 'text', content: '📈 Ingresos | 💵 Costo | 📊 Ganancia | 📋 Margen % | 🎫 Ticket Promedio | 🔢 Transacciones' },
        { type: 'sub', content: 'Secciones' },
        { type: 'bullet', content: 'Top 6 Productos por ingresos (gráfica + tabla con ranking)' },
        { type: 'bullet', content: 'Análisis Diario — Gráfica de línea con ingresos día a día' },
        { type: 'bullet', content: 'Distribución por Categoría — Gráfica de pastel + tabla' },
        { type: 'bullet', content: 'Estado de Proveedores — Totales + tabla detallada' },
        { type: 'sub', content: 'Exportar Reporte Completo (Excel)' },
        { type: 'text', content: 'Un solo clic genera un Excel con 5 hojas: Resumen, Detalle Ventas, Top Productos, Proveedores, Análisis Diario.' },
      ]
    },
    {
      title: '8. Gestión de Usuarios (Solo Gerente)',
      body: [
        { type: 'warning', content: 'Esta sección solo está disponible para el Gerente.' },
        { type: 'bullet', content: 'Ver todos los usuarios del sistema' },
        { type: 'bullet', content: 'Crear nuevos usuarios con contraseña automática' },
        { type: 'bullet', content: 'Cambiar el rol (Gerente / Empleado)' },
        { type: 'bullet', content: 'Activar o desactivar usuarios' },
        { type: 'bullet', content: 'Cambiar contraseñas (mínimo 8 caracteres)' },
        { type: 'bullet', content: 'Eliminar usuarios' },
        { type: 'sub', content: 'Crear nuevo usuario' },
        { type: 'step', content: '1. Haga clic en "Nuevo Usuario"' },
        { type: 'step', content: '2. Complete: nombre, correo, seleccione rol' },
        { type: 'step', content: '3. La contraseña se genera automáticamente (presione 🔄 para regenerar)' },
        { type: 'step', content: '4. Presione "Registrar Usuario"' },
        { type: 'danger', content: 'La contraseña solo se muestra una vez. Compártala con el usuario de forma segura.' },
      ]
    },
    {
      title: '9. Configuración de Moneda (Tasa de Cambio)',
      body: [
        { type: 'text', content: 'Todos los montos se muestran en Dólares (USD) y Bolívares Soberanos (Bs.S.) calculados automáticamente según la tasa de cambio.' },
        { type: 'sub', content: 'Cómo cambiar la tasa' },
        { type: 'step', content: '1. En la parte superior derecha, busque: "1 USD = X.XX Bs.S."' },
        { type: 'step', content: '2. Haga clic sobre el indicador' },
        { type: 'step', content: '3. Escriba la nueva tasa (ej: 50 si 1 USD = 50 Bs.S.)' },
        { type: 'step', content: '4. Se guarda automáticamente' },
        { type: 'tip', content: 'Se recomienda actualizar la tasa al inicio de cada jornada laboral.' },
        { type: 'text', content: 'Aplica en: Dashboard, Inventario, Ventas, Proveedores y Reportes.' },
      ]
    },
    {
      title: '10. Consejos, Errores Comunes y Soporte',
      body: [
        { type: 'sub', content: '✅ Recomendaciones' },
        { type: 'bullet', content: 'Registre las entradas de mercancía inmediatamente cuando llegue un proveedor' },
        { type: 'bullet', content: 'Registre las ventas en el momento de recibir el pago' },
        { type: 'bullet', content: 'Haga conteos físicos periódicos y ajuste el inventario' },
        { type: 'bullet', content: 'Revise el Dashboard cada mañana para ver alertas' },
        { type: 'bullet', content: 'Mantenga la tasa de cambio actualizada diariamente' },
        { type: 'sub', content: '❌ Errores comunes' },
        { type: 'table', headers: ['Error', 'Solución'], rows: [
          ['Olvidar registrar entrada', 'Regístrela en el momento, no lo deje para después'],
          ['No actualizar la tasa', 'Revise la tasa al inicio del día'],
          ['Vender más del stock', 'El sistema no lo permite. Revise antes de facturar'],
          ['Compartir contraseñas', 'Cada usuario debe tener su propia cuenta'],
        ]},
        { type: 'sub', content: '🔐 Seguridad' },
        { type: 'bullet', content: 'No comparta su contraseña con nadie' },
        { type: 'bullet', content: 'Cierre sesión al retirarse de la computadora' },
        { type: 'bullet', content: 'Si sospecha que usaron su cuenta, cambie la contraseña' },
        { type: 'sub', content: '🆘 Soporte' },
        { type: 'text', content: 'Si encuentra algún problema, contacte al Gerente del sistema.' },
      ]
    },
  ];

  // Renderizar cada sección
  fullContent.forEach((section) => {
    doc.addPage();

    // Membrete
    doc.setFillColor(22, 163, 74);
    doc.rect(0, 0, pageWidth, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.text('INVERSIONES NELCAMP C.A. — Manual de Capacitación', 14, 8);
    doc.setFontSize(7);
    doc.text(`Versión 1.0`, pageWidth - 14, 8, { align: 'right' });

    // Título de sección
    doc.setTextColor(22, 163, 74);
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text(section.title, 14, 28);

    doc.setDrawColor(22, 163, 74);
    doc.setLineWidth(0.5);
    doc.line(14, 32, pageWidth - 14, 32);

    let y = 40;

    section.body.forEach((item: any) => {
      const lineHeight = 5.5;

      if (y > pageHeight - 30) {
        doc.addPage();
        doc.setFillColor(22, 163, 74);
        doc.rect(0, 0, pageWidth, 12, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('INVERSIONES NELCAMP C.A. — Manual de Capacitación', 14, 8);
        y = 20;
      }

      if (item.type === 'text') {
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(item.content, pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * lineHeight + 2;
      } else if (item.type === 'sub') {
        doc.setTextColor(21, 128, 61);
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text(item.content, 14, y);
        y += 7;
      } else if (item.type === 'bullet') {
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const bulletText = '• ' + item.content;
        const lines = doc.splitTextToSize(bulletText, pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * lineHeight + 1.5;
      } else if (item.type === 'step') {
        doc.setTextColor(30, 41, 59);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        const lines = doc.splitTextToSize(item.content, pageWidth - 28);
        doc.text(lines, 14, y);
        y += lines.length * lineHeight + 1.5;
      } else if (item.type === 'warning') {
        doc.setFillColor(255, 251, 235);
        doc.rect(14, y - 2, pageWidth - 28, 10, 'F');
        doc.setTextColor(180, 83, 9);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('⚠ ' + item.content, 18, y + 3);
        y += 12;
      } else if (item.type === 'danger') {
        doc.setFillColor(254, 226, 226);
        doc.rect(14, y - 2, pageWidth - 28, 10, 'F');
        doc.setTextColor(185, 28, 28);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('🔴 ' + item.content, 18, y + 3);
        y += 12;
      } else if (item.type === 'tip') {
        doc.setFillColor(240, 253, 244);
        doc.rect(14, y - 2, pageWidth - 28, 10, 'F');
        doc.setTextColor(21, 128, 61);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'bold');
        doc.text('💡 ' + item.content, 18, y + 3);
        y += 12;
      } else if (item.type === 'table') {
        autoTable(doc, {
          head: [item.headers],
          body: item.rows,
          startY: y + 2,
          margin: { left: 14, right: 14 },
          headStyles: {
            fillColor: [22, 163, 74],
            textColor: 255,
            fontSize: 7.5,
            fontStyle: 'bold'
          },
          bodyStyles: { fontSize: 7.5 },
          alternateRowStyles: { fillColor: [248, 250, 252] },
          tableWidth: pageWidth - 28,
        });
        y = (doc as any).lastAutoTable.finalY + 6;
      }
    });
  });

  // Pie de página en todas las hojas
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(6);
    doc.setTextColor(148, 163, 184);
    doc.text('Documento Confidencial — INVERSIONES NELCAMP C.A. — Manual de Capacitación v1.0', pageWidth / 2, pageHeight - 5, { align: 'center' });
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - 14, pageHeight - 5, { align: 'right' });
  }

  doc.save('Manual_Capacitacion_NELCAMP.pdf');
}
