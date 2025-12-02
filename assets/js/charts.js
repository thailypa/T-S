// Gráficos e indicadores

/**
 * Crea un gráfico de barras simple usando Canvas
 * @param {string} canvasId - ID del elemento canvas
 * @param {Array} datos - Array de objetos {label: string, value: number}
 * @param {string} titulo - Título del gráfico
 */
function crearGraficoBarras(canvasId, datos, titulo) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 40;
    const barWidth = (width - padding * 2) / datos.length - 10;
    const maxValue = Math.max(...datos.map(d => d.value), 1);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, width, height);
    
    // Dibujar título
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(titulo, width / 2, 25);
    
    // Dibujar barras
    datos.forEach((dato, index) => {
        const barHeight = (dato.value / maxValue) * (height - padding * 2 - 50);
        const x = padding + index * (barWidth + 10);
        const y = height - padding - barHeight;
        
        // Color según valor
        let color = '#3498db';
        if (dato.value >= maxValue * 0.8) color = '#27ae60';
        else if (dato.value >= maxValue * 0.5) color = '#f39c12';
        else color = '#e74c3c';
        
        // Dibujar barra
        ctx.fillStyle = color;
        ctx.fillRect(x, y, barWidth, barHeight);
        
        // Dibujar valor
        ctx.fillStyle = '#2c3e50';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(dato.value.toFixed(1), x + barWidth / 2, y - 5);
        
        // Dibujar etiqueta
        ctx.fillStyle = '#7f8c8d';
        ctx.font = '11px Arial';
        ctx.fillText(dato.label, x + barWidth / 2, height - padding + 15);
    });
}

/**
 * Crea un gráfico circular (pie chart) simple
 * @param {string} canvasId - ID del elemento canvas
 * @param {Array} datos - Array de objetos {label: string, value: number, color: string}
 * @param {string} titulo - Título del gráfico
 */
function crearGraficoCircular(canvasId, datos, titulo) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 50;
    
    const total = datos.reduce((sum, d) => sum + d.value, 0);
    if (total === 0) return;
    
    // Limpiar canvas
    ctx.clearRect(0, 0, width, height);
    
    // Dibujar título
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(titulo, centerX, 25);
    
    let currentAngle = -Math.PI / 2;
    
    datos.forEach((dato, index) => {
        const sliceAngle = (dato.value / total) * 2 * Math.PI;
        
        // Dibujar segmento
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
        ctx.closePath();
        ctx.fillStyle = dato.color || ['#3498db', '#27ae60', '#f39c12', '#e74c3c', '#9b59b6'][index % 5];
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Dibujar etiqueta
        const labelAngle = currentAngle + sliceAngle / 2;
        const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
        const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);
        
        ctx.fillStyle = '#2c3e50';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(dato.label, labelX, labelY);
        
        currentAngle += sliceAngle;
    });
    
    // Leyenda
    let legendY = height - 80;
    datos.forEach((dato, index) => {
        ctx.fillStyle = dato.color || ['#3498db', '#27ae60', '#f39c12', '#e74c3c', '#9b59b6'][index % 5];
        ctx.fillRect(20, legendY, 15, 15);
        ctx.fillStyle = '#2c3e50';
        ctx.font = '11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText(`${dato.label}: ${dato.value} (${((dato.value / total) * 100).toFixed(1)}%)`, 40, legendY + 12);
        legendY += 20;
    });
}

/**
 * Crea un indicador KPI visual
 * @param {string} contenedorId - ID del contenedor
 * @param {string} titulo - Título del indicador
 * @param {number} valor - Valor del indicador
 * @param {string} unidad - Unidad del valor (ej: 'horas', '%')
 * @param {string} estado - Estado ('excelente', 'bueno', 'regular', 'critico')
 */
function crearIndicadorKPI(contenedorId, titulo, valor, unidad, estado) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    
    const colores = {
        excelente: '#27ae60',
        bueno: '#3498db',
        regular: '#f39c12',
        critico: '#e74c3c'
    };
    
    const color = colores[estado] || '#95a5a6';
    
    const html = `
        <div style="background: white; padding: 25px; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,0.1); text-align: center; border-top: 4px solid ${color};">
            <h3 style="color: #7f8c8d; font-size: 14px; margin: 0 0 10px 0; text-transform: uppercase;">${titulo}</h3>
            <div style="font-size: 36px; font-weight: bold; color: ${color}; margin: 10px 0;">
                ${valor.toFixed(2)}
            </div>
            <div style="color: #95a5a6; font-size: 12px; text-transform: uppercase;">${unidad}</div>
            <div style="margin-top: 10px; padding: 5px 15px; background: ${color}; color: white; border-radius: 20px; display: inline-block; font-size: 11px; text-transform: uppercase;">
                ${estado}
            </div>
        </div>
    `;
    
    contenedor.innerHTML = html;
}

/**
 * Crea un gráfico de línea simple
 * @param {string} canvasId - ID del elemento canvas
 * @param {Array} datos - Array de objetos {label: string, value: number}
 * @param {string} titulo - Título del gráfico
 */
function crearGraficoLinea(canvasId, datos, titulo) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const padding = 50;
    const maxValue = Math.max(...datos.map(d => d.value), 1);
    
    // Limpiar canvas
    ctx.clearRect(0, 0, width, height);
    
    // Dibujar título
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(titulo, width / 2, 25);
    
    // Calcular puntos
    const puntos = datos.map((dato, index) => {
        const x = padding + (index / (datos.length - 1 || 1)) * (width - padding * 2);
        const y = height - padding - (dato.value / maxValue) * (height - padding * 2 - 30);
        return { x, y, label: dato.label, value: dato.value };
    });
    
    // Dibujar línea
    ctx.strokeStyle = '#3498db';
    ctx.lineWidth = 3;
    ctx.beginPath();
    puntos.forEach((punto, index) => {
        if (index === 0) {
            ctx.moveTo(punto.x, punto.y);
        } else {
            ctx.lineTo(punto.x, punto.y);
        }
    });
    ctx.stroke();
    
    // Dibujar puntos
    puntos.forEach(punto => {
        ctx.fillStyle = '#3498db';
        ctx.beginPath();
        ctx.arc(punto.x, punto.y, 5, 0, 2 * Math.PI);
        ctx.fill();
        
        // Etiqueta
        ctx.fillStyle = '#2c3e50';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(punto.label, punto.x, height - padding + 20);
        ctx.fillText(punto.value.toFixed(1), punto.x, punto.y - 10);
    });
}

/**
 * Renderiza un dashboard con múltiples KPIs
 * @param {object} kpis - Objeto con MTBF, MTTR y Disponibilidad
 * @param {string} contenedorId - ID del contenedor
 */
function renderizarDashboardKPIs(kpis, contenedorId) {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) return;
    
    const estadoMTBF = kpis.mtbf >= 100 ? 'bueno' : kpis.mtbf >= 50 ? 'regular' : 'critico';
    const estadoMTTR = kpis.mttr <= 4 ? 'bueno' : kpis.mttr <= 8 ? 'regular' : 'critico';
    const estadoDisp = kpis.disponibilidad >= 95 ? 'bueno' : kpis.disponibilidad >= 90 ? 'regular' : 'critico';
    
    const html = `
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-top: 20px;">
            <div id="kpi-mtbf"></div>
            <div id="kpi-mttr"></div>
            <div id="kpi-disponibilidad"></div>
        </div>
    `;
    
    contenedor.innerHTML = html;
    
    crearIndicadorKPI('kpi-mtbf', 'MTBF', kpis.mtbf, 'horas', estadoMTBF);
    crearIndicadorKPI('kpi-mttr', 'MTTR', kpis.mttr, 'horas', estadoMTTR);
    crearIndicadorKPI('kpi-disponibilidad', 'Disponibilidad', kpis.disponibilidad, '%', estadoDisp);
}

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
    window.crearGraficoBarras = crearGraficoBarras;
    window.crearGraficoCircular = crearGraficoCircular;
    window.crearIndicadorKPI = crearIndicadorKPI;
    window.crearGraficoLinea = crearGraficoLinea;
    window.renderizarDashboardKPIs = renderizarDashboardKPIs;
}
