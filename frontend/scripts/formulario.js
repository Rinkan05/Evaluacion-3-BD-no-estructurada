window.onload = function () {
    // Al cargar la página, traemos los usuarios para llenar el <select>
    obtenerUsuariosParaSelect();
};

async function obtenerUsuariosParaSelect() {
    try {
        const respuesta = await fetch('http://localhost:3000/usuarios');
        const usuarios = await respuesta.json();

        const selectUsuario = document.getElementById('selectUsuario');
        
        usuarios.forEach(usuario => {
            const opcion = document.createElement('option');
            opcion.value = usuario._id; // Guardamos el ID de Mongoose
            opcion.textContent = `${usuario.rut} - ${usuario.nombre}`; // Mostramos RUT y Nombre
            selectUsuario.appendChild(opcion);
        });
    } catch (error) {
        console.log('Error al obtener usuarios: ', error);
    }
}

function validarCampo(campo) {
    if (campo.value.trim() === '') {
        campo.classList.add('is-invalid', 'alerta');
        return false;
    } else {
        campo.classList.remove('is-invalid', 'alerta');
        campo.classList.add('is-valid');
        return true;
    }
}

function validarFormularioHobby() {
    // Obtenemos todos los elementos
    let usuario = document.getElementById('selectUsuario');
    let nombre = document.getElementById('inputNombre');
    let categoria = document.getElementById('inputCategoria');
    let frecuencia = document.getElementById('inputFrecuencia');
    let nivel = document.getElementById('selectNivel');
    let experiencia = document.getElementById('inputExperiencia');
    let lugar = document.getElementById('inputLugar');
    let costo = document.getElementById('inputCosto');
    let descripcion = document.getElementById('inputDescripcion');
    
    let formularioValido = true;

    // Validamos que no estén vacíos
    if (!validarCampo(usuario)) formularioValido = false;
    if (!validarCampo(nombre)) formularioValido = false;
    if (!validarCampo(categoria)) formularioValido = false;
    if (!validarCampo(frecuencia)) formularioValido = false;
    if (!validarCampo(nivel)) formularioValido = false;
    if (!validarCampo(experiencia)) formularioValido = false;
    if (!validarCampo(lugar)) formularioValido = false;
    if (!validarCampo(costo)) formularioValido = false;
    if (!validarCampo(descripcion)) formularioValido = false;

    if (formularioValido) {
        const formulario = document.getElementById('registroHobby');
        const datosFormulario = new FormData(formulario);

        // Convertimos el FormData a un objeto base
        const data = Object.fromEntries(datosFormulario.entries());

        // Aseguramos que los números viajen como Number y el boolean como Boolean
        data.aniosExperiencia = Number(data.aniosExperiencia);
        data.costoMensual = Number(data.costoMensual);
        data.activo = data.activo === 'true';

        // Enviamos al backend
        const enviarDatos = async () => {
            try {
                const respuesta = await fetch('http://localhost:3000/guardarHobby', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const info = await respuesta.json();
                
                if (respuesta.ok) {
                    alert('Hobby registrado correctamente.');
                    formulario.reset();
                    // Opcional: redirigir a la tabla
                    // window.location.href = './inicio.html';
                } else {
                    alert('Error del servidor: ' + info.mensaje);
                }
            } catch (error) {
                console.log('Error al guardar los datos: ', error);
                alert('No se pudo conectar con el servidor.');
            }
        }
        enviarDatos();
    } else {
        alert('Por favor, complete todos los campos requeridos marcados en rojo.');
    }
}