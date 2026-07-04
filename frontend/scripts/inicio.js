window.onload = function() {
    obtenerUsuarios();
};

async function obtenerUsuarios() {
    try {
        const respuesta = await fetch('http://localhost:3000/hobbies'); 
        const datos = await respuesta.json();

        const listaParaTabla = datos.map(item => ({
            nombre: item.datosUsuario?.nombre ?? 'Sin usuario',
            rut: item.datosUsuario?.rut ?? '---',
            hobbyNombre: item.nombre ?? 'Sin hobby',
            categoria: item.categoria ?? 'N/A',
            estado: item.activo ? 'Activo' : 'Inactivo'
        }));

        // Configuración de DataTables
        if ($.fn.DataTable.isDataTable('#tablaUsuarios')) {
            $('#tablaUsuarios').DataTable().destroy();
        }

        new DataTable('#tablaUsuarios', {
            data: listaParaTabla,
            columns: [
                { data: 'nombre' },
                { data: 'rut' },
                { data: 'hobbyNombre' },
                { data: 'categoria' },
                { data: 'estado' }
            ]
        });
    } catch (error) {
        console.error('Error al cargar datos cruzados:', error);
    }
}