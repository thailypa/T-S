// Cálculo de KPIs (MTTR, MTBF)

/**
 * Calcula el MTBF (Mean Time Between Failures)
 * @param {number} tiempoTotal - Tiempo total de operación en horas
 * @param {number} numFallas - Número de fallas ocurridas
 * @returns {number} MTBF en horas
 */
function calcularMTBF(tiempoTotal, numFallas) {
    if (numFallas === 0 || !tiempoTotal || !numFallas) {
        return 0;
    }
    return tiempoTotal / numFallas;
}

/**
 * Calcula el MTTR (Mean Time To Repair)
 * @param {number} tiempoReparacionTotal - Tiempo total de reparación en horas
 * @param {number} numReparaciones - Número de reparaciones realizadas
 * @returns {number} MTTR en horas
 */
function calcularMTTR(tiempoReparacionTotal, numReparaciones) {
    if (numReparaciones === 0 || !tiempoReparacionTotal || !numReparaciones) {
        return 0;
    }
    return tiempoReparacionTotal / numReparaciones;
}

/**
 * Calcula la Disponibilidad del equipo
 * @param {number} mtbf - Mean Time Between Failures
 * @param {number} mttr - Mean Time To Repair
 * @returns {number} Disponibilidad en porcentaje
 */
function calcularDisponibilidad(mtbf, mttr) {
    if (mtbf === 0 || !mtbf || !mttr) {
        return 0;
    }
    const disponibilidad = (mtbf / (mtbf + mttr)) * 100;
    return Math.round(disponibilidad * 100) / 100; // Redondear a 2 decimales
}

/**
 * Obtiene el estado del KPI según su valor
 * @param {string} tipo - Tipo de KPI ('mtbf', 'mttr', 'disponibilidad')
 * @param {number} valor - Valor del KPI
 * @returns {object} Objeto con estado y color
 */
function obtenerEstadoKPI(tipo, valor) {
    let estado, color;
    
    switch(tipo) {
        case 'mtbf':
            if (valor >= 200) {
                estado = 'Excelente';
                color = '#27ae60';
            } else if (valor >= 100) {
                estado = 'Bueno';
                color = '#3498db';
            } else if (valor >= 50) {
                estado = 'Regular';
                color = '#f39c12';
            } else {
                estado = 'Crítico';
                color = '#e74c3c';
            }
            break;
            
        case 'mttr':
            if (valor <= 2) {
                estado = 'Excelente';
                color = '#27ae60';
            } else if (valor <= 4) {
                estado = 'Bueno';
                color = '#3498db';
            } else if (valor <= 8) {
                estado = 'Regular';
                color = '#f39c12';
            } else {
                estado = 'Crítico';
                color = '#e74c3c';
            }
            break;
            
        case 'disponibilidad':
            if (valor >= 98) {
                estado = 'Excelente';
                color = '#27ae60';
            } else if (valor >= 95) {
                estado = 'Bueno';
                color = '#3498db';
            } else if (valor >= 90) {
                estado = 'Regular';
                color = '#f39c12';
            } else {
                estado = 'Crítico';
                color = '#e74c3c';
            }
            break;
            
        default:
            estado = 'N/A';
            color = '#95a5a6';
    }
    
    return { estado, color };
}

/**
 * Formatea el tiempo en horas a formato legible
 * @param {number} horas - Horas a formatear
 * @returns {string} Tiempo formateado
 */
function formatearTiempo(horas) {
    if (!horas || horas === 0) return '0 horas';
    
    const dias = Math.floor(horas / 24);
    const horasRestantes = Math.floor(horas % 24);
    const minutos = Math.floor((horas % 1) * 60);
    
    let resultado = '';
    if (dias > 0) {
        resultado += `${dias} día${dias > 1 ? 's' : ''} `;
    }
    if (horasRestantes > 0) {
        resultado += `${horasRestantes} hora${horasRestantes > 1 ? 's' : ''} `;
    }
    if (minutos > 0 && dias === 0) {
        resultado += `${minutos} minuto${minutos > 1 ? 's' : ''}`;
    }
    
    return resultado.trim() || `${horas.toFixed(2)} horas`;
}

/**
 * Calcula KPIs desde datos de fallas almacenados
 * @param {string} maquinaId - ID de la máquina
 * @returns {object} Objeto con MTBF, MTTR y Disponibilidad
 */
function calcularKPIsDesdeDatos(maquinaId) {
    const fallas = JSON.parse(localStorage.getItem('fallas')) || [];
    const fallasMaquina = fallas.filter(f => f.maquina === maquinaId);
    
    if (fallasMaquina.length === 0) {
        return {
            mtbf: 0,
            mttr: 0,
            disponibilidad: 0,
            numFallas: 0
        };
    }
    
    // Calcular tiempo total de reparación
    const tiempoReparacionTotal = fallasMaquina.reduce((sum, falla) => {
        return sum + (parseFloat(falla.tiempoReparacion) || 0);
    }, 0);
    
    // Calcular MTTR
    const mttr = calcularMTTR(tiempoReparacionTotal, fallasMaquina.length);
    
    // Para MTBF, necesitaríamos el tiempo total de operación
    // Por ahora, usamos un valor estimado basado en las fechas
    const fechaPrimera = new Date(fallasMaquina[0].fecha);
    const fechaUltima = new Date(fallasMaquina[fallasMaquina.length - 1].fecha);
    const diasOperacion = (fechaUltima - fechaPrimera) / (1000 * 60 * 60 * 24);
    const horasOperacion = diasOperacion * 24; // Asumiendo operación 24/7
    
    const mtbf = calcularMTBF(horasOperacion, fallasMaquina.length);
    const disponibilidad = calcularDisponibilidad(mtbf, mttr);
    
    return {
        mtbf: Math.round(mtbf * 100) / 100,
        mttr: Math.round(mttr * 100) / 100,
        disponibilidad: Math.round(disponibilidad * 100) / 100,
        numFallas: fallasMaquina.length
    };
}

// Exportar funciones para uso global
if (typeof window !== 'undefined') {
    window.calcularMTBF = calcularMTBF;
    window.calcularMTTR = calcularMTTR;
    window.calcularDisponibilidad = calcularDisponibilidad;
    window.obtenerEstadoKPI = obtenerEstadoKPI;
    window.formatearTiempo = formatearTiempo;
    window.calcularKPIsDesdeDatos = calcularKPIsDesdeDatos;
}
