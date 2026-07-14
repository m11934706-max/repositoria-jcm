const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
    cors: { origin: "*" }
});

// Esto le dice al servidor que muestre tu archivo index.html cuando entres a la página
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

io.on('connection', (socket) => {
    console.log('Dispositivo conectado: ' + socket.id);

    let usuarioActual = "";

    // Escucha cuando alguien se registra en el HTML
    socket.on('usuario_registrado', (datos) => {
        usuarioActual = datos.nombre;
        console.log(`${usuarioActual} ha entrado al chat.`);
        
        // Avisa a todos los demás dispositivos conectados
        socket.broadcast.emit('notificar_registro', { nombre: usuarioActual });
    });

    // Escucha cuando alguien envía un mensaje de chat
    socket.on('enviar_mensaje', (mensaje) => {
        // Envía el mensaje a todos
        io.emit('recibir_mensaje', {
            usuario: usuarioActual || "Anónimo",
            texto: mensaje
        });
    });

    socket.on('disconnect', () => {
        if (usuarioActual) {
            console.log(`${usuarioActual} se desconectó`);
            socket.broadcast.emit('usuario_desconectado', { nombre: usuarioActual });
        }
    });
});

// El servidor correrá en el puerto 3000
const PORT = 3000;
http.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor de chat corriendo en http://localhost:${PORT}`);
});