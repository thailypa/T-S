// JavaScript para mantenimiento

document.addEventListener('DOMContentLoaded', function() {
    // Simular datos de mantenimiento
    const mantenimientoData = {
        mtbf: '120 horas',
        mttr: '4 horas',
        disponibilidad: '96%'
    };
    
    // Actualizar indicadores
    function actualizarIndicadores() {
        document.querySelectorAll('.indicador').forEach(indicador => {
            const tipo = indicador.dataset.tipo;
            if (mantenimientoData[tipo]) {
                indicador.textContent = mantenimientoData[tipo];
            }
        });
    }
    
    actualizarIndicadores();
});

