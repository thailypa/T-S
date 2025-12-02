// Gestión de cronogramas

/**
 * Genera un cronograma de mantenimiento
 * @param {string} maquinaId - ID de la máquina
 * @param {string} fechaInicio - Fecha de inicio (YYYY-MM-DD)
 * @param {number} frecuencia - Frecuencia en días
 * @param {number} numMantenimientos - Número de mantenimientos a programar
 * @returns {Array} Array de objetos con fechas programadas
 */
function generarCronograma(maquinaId, fechaInicio, frecuencia, numMantenimientos) {
    const cronograma = [];
    const fecha = new Date(fechaInicio);
    
    for (let i = 0; i < numMantenimientos; i++) {
        const fechaStr = fecha.toISOString().split('T')[0];
        const fechaFormateada = fecha.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
        const diaSemana = fecha.toLocaleDateString('es-ES', { weekday: 'long' });
        
        cronograma.push({
            numero: i + 1,
            fecha: fechaStr,
            fechaFormateada: fechaFormateada,
            diaSemana: diaSemana,
            maquinaId: maquinaId,
            estado: 'pendiente'
        });
        
        // Agregar frecuencia días
        fecha.setDate(fecha.getDate() + frecuencia);
    }
    
    return cronograma;
}

/**
 * Guarda un cronograma en localStorage
 * @param {string} maquinaId - ID de la máquina
 * @param {Array} cronograma - Array del cronograma
 */
function guardarCronograma(maquinaId, cronograma) {
    const cronogramas = JSON.parse(localStorage.getItem('cronogramas')) || {};
    cronogramas[maquinaId] = cronograma;
    localStorage.setItem('cronogramas', JSON.stringify(cronogramas));
}

/**
 * Obtiene el cronograma de una máquina
 * @param {string} maquinaId - ID de la máquina
 * @returns {Array} Cronograma de la máquina
 */
function obtenerCronograma(maquinaId) {
    const cronogramas = JSON.parse(localStorage.getItem('cronogramas')) || {};
    return cronogramas[maquinaId] || [];
}

/**
 * Marca un mantenimiento como completado
 * @param {string} maquinaId - ID de la máquina
 * @param {number} numeroMantenimiento - Número del mantenimiento
 */
function completarMantenimiento(maquinaId, numeroMantenimiento) {
    const cronogramas = JSON.parse(localStorage.getItem('cronogramas')) || {};
    if (cronogramas[maquinaId]) {
        const mantenimiento = cronogramas[maquinaId].find(m => m.numero === numeroMantenimiento);
        if (mantenimiento) {
            mantenimiento.estado = 'completado';
            mantenimiento.fechaCompletado = new Date().toISOString();
            localStorage.setItem('cronogramas', JSON.stringify(cronogramas));
        }
    }
}

/**
 * Obtiene los mantenimientos próximos (próximos 30 días)
 * @returns {Array} Array de mantenimientos próximos
 */
function obtenerMantenimientosProximos() {
    const cronogramas = JSON.parse(localStorage.getItem('cronogramas')) || {};
    const mantenimientosProximos = [];
    const hoy = new Date();
    const fechaLimite = new Date();
    fechaLimite.setDate(fechaLimite.getDate() + 30);
    
    Object.keys(cronogramas).forEach(maquinaId => {
        cronogramas[maquinaId].forEach(mantenimiento => {
            if (mantenimiento.estado === 'pendiente') {
                const fechaMantenimiento = new Date(mantenimiento.fecha);
                if (fechaMantenimiento >= hoy && fechaMantenimiento <= fechaLimite) {
                    mantenimientosProximos.push({
                        ...mantenimiento,
                        maquinaId: maquinaId
                    });
                }
            }
        });
    });
    
    // Ordenar por fecha
    mantenimientosProximos.sort((a, b) => {
        return new Date(a.fecha) - new Date(b.fecha);
    });
    
    return mantenimientosProximos;
}

/**
 * Obtiene los mantenimientos vencidos
 * @returns {Array} Array de mantenimientos vencidos
 */
function obtenerMantenimientosVencidos() {
    const cronogramas = JSON.parse(localStorage.getItem('cronogramas')) || {};
    const mantenimientosVencidos = [];
    const hoy = new Date();
    
    Object.keys(cronogramas).forEach(maquinaId => {
        cronogramas[maquinaId].forEach(mantenimiento => {
            if (mantenimiento.estado === 'pendiente') {
                const fechaMantenimiento = new Date(mantenimiento.fecha);
                if (fechaMantenimiento < hoy) {
                    mantenimientosVencidos.push({
                        ...mantenimiento,
                        maquinaId: maquinaId
                    });
                }
            }
        });
    });
    
    return mantenimientosVencidos;
}

/**
 * Calcula el porcentaje de cumplimiento del cronograma
 * @param {string} maquinaId - ID de la máquina
 * @returns {number} Porcentaje de cumplimiento
 */
function calcularCumplimiento(maquinaId) {
    const cronograma = obtenerCronograma(maquinaId);
    if (cronograma.length === 0) return 0;
    
    const completados = cronograma.filter(m => m.estado === 'completado').length;
    return Math.round((completados / cronograma.length) * 100);
}

/**
 * Renderiza un cronograma en una tabla HTML
 * @param {string} maquinaId - ID de la máquina
 * @param {string} contenedorId - ID del contenedor donde se mostrará
 */
function renderizarCronograma(maquinaId, contenedorId) {
    const cronograma = obtenerCronograma(maquinaId);
    const contenedor = document.getElementById(contenedorId);
    
    if (!contenedor) return;
    
    if (cronograma.length === 0) {
        contenedor.innerHTML = '<p>No hay cronograma programado para esta máquina.</p>';
        return;
    }
    
    let html = `
        <table class="cronograma-table" style="width: 100%; border-collapse: collapse; margin-top: 15px;">
            <thead>
                <tr style="background: #2c3e50; color: white;">
                    <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">#</th>
                    <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Fecha</th>
                    <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Día</th>
                    <th style="padding: 12px; text-align: left; border: 1px solid #ddd;">Estado</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    cronograma.forEach(m => {
        const estadoColor = m.estado === 'completado' ? '#27ae60' : '#f39c12';
        const estadoTexto = m.estado === 'completado' ? '✓ Completado' : '⏳ Pendiente';
        
        html += `
            <tr style="border-bottom: 1px solid #ddd;">
                <td style="padding: 10px; border: 1px solid #ddd;">${m.numero}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${m.fechaFormateada}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">${m.diaSemana}</td>
                <td style="padding: 10px; border: 1px solid #ddd; color: ${estadoColor}; font-weight: 600;">${estadoTexto}</td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
        <p style="margin-top: 15px; color: #7f8c8d;">
            <strong>Cumplimiento:</strong> ${calcularCumplimiento(maquinaId)}%
        </p>
    `;
    
    contenedor.innerHTML = html;
}

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
    window.generarCronograma = generarCronograma;
    window.guardarCronograma = guardarCronograma;
    window.obtenerCronograma = obtenerCronograma;
    window.completarMantenimiento = completarMantenimiento;
    window.obtenerMantenimientosProximos = obtenerMantenimientosProximos;
    window.obtenerMantenimientosVencidos = obtenerMantenimientosVencidos;
    window.calcularCumplimiento = calcularCumplimiento;
    window.renderizarCronograma = renderizarCronograma;
}
