import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

import qrcode from 'qrcode-terminal';

async function chatgpt_response(message_in) {
    try {
        const res = await fetch(`http://localhost:4005/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message_in}),
        });
    }
    catch{
        console.log("Error de chatgpt")
    }

    return res.reply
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
    console.log(`📩 Mensaje de ${message.from}: ${message.body}`);

    if (message.body.toLowerCase() === 'hola') {
        const response_gpt = chatgpt_response(message.body);
        message.reply(`👋 ¡Hola! ¿Cómo estás?, ${response_gpt}`);
    }
    else if (message.body.toLowerCase() === '!ayuda') {
        message.reply('Este bot sirve para hacer consultas sobre locales y eventos de la ciudad de valdivia, ingresa tu consulta y el bot te respondera');
    }
    else if(message.hasMedia && message.type === 'ptt'){
        try {
            const media = await message.downloadMedia();
            if (media){
                message.reply("Mensage recibido");
            }
            else {
                message.reply("No se pudo descargar mensaje");
            }
        }
        catch{
            console.error('Error al descargar el audio:', error);
        }
    }

    else    {
        const response_gpt = chatgpt_response(message.body);
        message.reply(`Respuesta de ChatGPT, ${response_gpt}`)
    }
});



process.on('SIGINT', () => {
    console.log('🔌 Cerrando bot de WhatsApp...');
    client.destroy(); // Cierra sesión y libera recursos
    process.exit();
});


// Iniciar cliente
client.initialize();