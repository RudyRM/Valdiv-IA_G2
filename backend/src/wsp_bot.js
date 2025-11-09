import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

import qrcode from 'qrcode-terminal';

async function chatgpt_response(message_in) {
    console.log("response start")
    try {
        const res = await fetch(`http://localhost:4005/api/chat_wsp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message_in}),
        });
        const data = await res.json();
        console.log("response end")
        console.log(data)
        return data.reply; // Ajusta según tu API
        
    }
    catch (error){
        console.log("Error de chatgpt")
        console.error(error)
    }
};

// Crear cliente con almacenamiento local
const client = new Client({
    authStrategy: new LocalAuth()
});

// Mostrar el QR para vincular el número de WhatsApp
client.on('qr', qr => {
    console.log('Escanea este QR con tu WhatsApp:');
    qrcode.generate(qr, { small: true });
});

// Confirmar conexión
client.on('ready', () => {
    console.log('✅ Bot de WhatsApp está listo!');
});

// Escuchar mensajes entrantes
client.on('message',async message => {
    
    let response_gpt = message.body;
    if(message.hasMedia && message.type === 'ptt'){
        console.log(`🔊 Mensaje de audio de ${message.from}`);
        try {
            const media = await message.downloadMedia();
            if (media){
                message.reply("Mensage recibido");
                // Mandar mensaje de audio a transcribir
                // Recibir el mensaje transcrito
                //response_gpt = await chatgpt_response(message.body);
            }
            else {
                message.reply("No se pudo descargar mensaje");
            }
        }
        catch{
            console.error('Error al descargar el audio:', error);
        }
    }
    else if (message.type !== 'chat'){
        message.reply("Lo siento, no puedo ver imagenes o stickers, pero puedes escribir la pregunta que tengas.")
        return;
    }
    else {
        console.log(`📩 Mensaje de texto de ${message.from}: ${message.body}`);
    }
    //Enviar y recibir respuesta de chatgpt

    console.log("chat start")
    const chat = await message.getChat()
    await chat.sendStateTyping()
    const keepTyping = setInterval(() => {
    chat.sendStateTyping();
    }, 20000);
    response_gpt = await chatgpt_response(message.body)
    chat.sendMessage(`${response_gpt}`)
    clearInterval(keepTyping);
    console.log("chat end")
    console.log("✅ Respuesta enviada")

});



process.on('SIGINT', () => {
    console.log('🔌 Cerrando bot de WhatsApp...');
    client.destroy(); // Cierra sesión y libera recursos
    process.exit();
});


// Iniciar cliente
client.initialize();