// Importamos las librerías instaladas
const express = require('express'); // Express permite generar la aplicación backend
const cors = require('cors'); // Cors permite que el servidor reciba solicitudes externas
const mongoose = require('mongoose'); // ORM que permite trabajar con objetos y DBs
const bcrypt = require('bcrypt');

// Iniciar la aplicación express
const aplicacion = express();
const puerto = 3000;

// Instanciar las clases necesarias en nuestra aplicación
aplicacion.use(cors());
aplicacion.use(express.json());

// Crear la conexión a DB
mongoose.connect('mongodb://localhost:27017/AP_N3_C1')
    .then(() => console.log('Conexión Exitosa!'))
    .catch((excepcion) => console.log('No ha sido posible conectarse por el siguiente error: ', excepcion));

const port = process.env.port || 3000;
aplicacion.listen(puerto, () => console.log(`Corriendo en el puerto ${port}`))

const hobbySchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    nombre: { type: String, required: true },
    categoria: { type: String, required: true },
    frecuencia: { type: String },
    nivel: { type: String },
    aniosExperiencia: { type: Number },
    lugar: { type: String },
    costoMensual: { type: Number },
    descripcion: { type: String },
    activo: { type: Boolean, default: true }
});

// Crear el MODELO asociando la colección 'hobbies'
const Hobby = mongoose.model('Hobby', hobbySchema, 'hobbies');

const comuna = new mongoose.Schema({
    codigo: String,
    nombre: String,
    region: String
});
// Crear un OBJETO en base al MODELO comuna
const Comuna = mongoose.model('Comuna', comuna, 'comunas');

const direccion = new mongoose.Schema({
    comuna: String,
    calle: String,
    numero: String,
    departamento: String
});

// Crear el MODELO de datos
const usuario = new mongoose.Schema({
    nombre: String,
    email: String,
    rut: String,
    telefono: String,
    contrasena: String,
    nacimiento: Date,
    genero: String,
    nacionalidad: String,
    direccion: [direccion]
});
// Crear un OBJETO en base al MODELO usuario
const Usuario = mongoose.model('Usuario', usuario, 'usuarios');

const pais = new mongoose.Schema({
    nombre: String,
    iso2: String,
    iso3: String,
    codigoPais: String,
    nacionalidad: String
});
// Crear un OBJETO en base al MODELO usuario
const Pais = mongoose.model('Pais', pais, 'paises');

// Crear el método para CREAR esos objetos en DB
aplicacion.post('/guardarUsuario', async (request, response) => {
    try {
        const { nombre, email, rut, telefono, contrasena, nacimiento, genero, nacionalidad, direccion } = request.body;

        const saltRounds = 10;
        const contrasenaEncriptada = await bcrypt.hash(contrasena, saltRounds);

        const jsonDireccion = JSON.parse(direccion);

        const nuevoUsuario = new Usuario({ nombre, email, rut, telefono, contrasena: contrasenaEncriptada, nacimiento, genero, nacionalidad, direccion: jsonDireccion });

        await nuevoUsuario.save();
        response.status(200).json({ mensaje: 'Datos almacenados correctamente.' });
    } catch (excepcion) {
        response.status(500).json({ mensaje: 'No se han podido almacenar los datos: ', excepcion });
    }
});

// Crear método para obtener objetos desde la DB
aplicacion.get('/usuarios', async (request, response) => {
    try {
        const usuarios = await Usuario.aggregate([{ // Colección original que queremos consultar
            $lookup:{
                from:'paises', // Colección desde la que quiero agregar datos
                localField:'nacionalidad', // CAmpo que relaciona la data de la colección agregada en la colección consultada
                foreignField:'iso2', // Campo de la tabla agragada que tiene la información relacionada
                as: 'paisOrigen' // Nombre dinámico que le daremos al objeto nuevo
            }
        }]);

        if (!usuarios || usuarios.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron usuarios registrados.' });
        }

        response.status(200).json(usuarios);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});

aplicacion.get('/paises', async (request, response) => {
    try {
        const paises = await Pais.find().exec();
        if (!paises || paises.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron países registrados.' });
        }

        response.status(200).json(paises);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});

aplicacion.get('/comunas', async (request, response) => {
    try {
        const comunas = await Comuna.find().exec();
        if (!comunas || comunas.length === 0) {
            return response.status(404).json({ mensaje: 'No se encontraron comunas registradas.' });
        }

        response.status(200).json(comunas);
    } catch (error) {
        response.status(500).json({ mensaje: 'No ha sido posible obtener los datos: ', error })
    }
});

// Ruta para CREAR un objeto Hobby
aplicacion.post('/guardarHobby', async (request, response) => {
    try {
        const { usuario, nombre, categoria, frecuencia, nivel, aniosExperiencia, lugar, costoMensual, descripcion, activo } = request.body;
        
        const nuevoHobby = new Hobby({ 
            usuario, nombre, categoria, frecuencia, nivel, aniosExperiencia, lugar, costoMensual, descripcion, activo 
        });
        
        await nuevoHobby.save();
        response.status(200).json({ mensaje: 'Hobby almacenado correctamente.' });
    } catch (excepcion) {
        response.status(500).json({ mensaje: 'Error al almacenar el hobby', error: excepcion.message });
    }
});

aplicacion.get('/hobbies', async (request, response) => {
    try {
        const hobbies = await Hobby.aggregate([
            {
                $lookup: {
                    from: 'usuarios',           // Colección original de usuarios
                    localField: 'usuario',      // Propiedad en el esquema Hobby
                    foreignField: '_id',        // ID automático del usuario
                    as: 'datosUsuario'          // Objeto resultante cruzado
                }
            },
            {
                $unwind: '$datosUsuario' // Desempaqueta el arreglo para facilitar su lectura
            }
        ]);

        if (!hobbies || hobbies.length === 0) {
            return response.status(404).json({ mensaje: 'No hay hobbies registrados.' });
        }

        response.status(200).json(hobbies);
    } catch (error) {
        response.status(500).json({ mensaje: 'Error al consultar hobbies', error: error.message });
    }
});