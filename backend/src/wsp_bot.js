import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

import qrcode from 'qrcode-terminal';
import FormData from 'form-data';
import { Readable } from 'stream';

async function chatgpt_response(message_in) {
    try {
        const res = await fetch(`http://localhost:4005/api/chat_wsp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message_in}),
        });
        const data = await res.json();
        console.log(data)
        return data.reply; // Ajusta según tu API
        
    }
    catch (error){
        console.log("Error de chatgpt")
        console.error(error)
    }
};

async function transcribeAudio(media) {
    try {
        // Convertir base64 a Buffer
        const buffer = Buffer.from(media.data, 'base64');
        
        // Crear FormData de node-fetch
        const form = new FormData();
        
        // Determinar extensión según mimetype
        let extension = '.ogg'; // default para WhatsApp PTT
        if (media.mimetype.includes('ogg')) {
            extension = '.ogg';
        } else if (media.mimetype.includes('mpeg')) {
            extension = '.mp3';
        } else if (media.mimetype.includes('mp4')) {
            extension = '.mp4';
        } else if (media.mimetype.includes('webm')) {
            extension = '.webm';
        }
        
        // Agregar el archivo al FormData
        form.append('audio', buffer, {
            filename: `audio_${Date.now()}${extension}`,
            contentType: media.mimetype
        });
        
        console.log(`📤 Enviando audio a API de transcripción...`);
        console.log(`   URL: http://localhost:3005/audio`);
        console.log(`   Mimetype: ${media.mimetype}`);
        console.log(`   Tamaño: ${buffer.length} bytes`);
        
        // Enviar a la API usando node-fetch con FormData
        const response = await fetch('http://localhost:3005/audio', {
            method: 'POST',
            body: form,
            headers: form.getHeaders()
        });
        
        console.log(`📥 Respuesta recibida con status: ${response.status}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ Error de API: ${errorText}`);
            throw new Error(`API respondió con status ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('✅ Transcripción recibida:', result);
        
        return result.text || 'No se pudo transcribir el audio';
        
    } catch (error) {
        console.error('❌ Error al transcribir audio:', error);
        throw error;
    }
}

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
                /*const response = await fetch('http://localhost:3005/audio', {
                    method: 'POST',
                    body: media
                });

                console.log(response);*/
                const transcription = await transcribeAudio(media);
                console.log(`📝 Transcripción: ${transcription}`);
            }
            else {
                message.reply("No se pudo descargar mensaje");
            }
        }
        catch(err){
            console.error('Error al descargar el audio:', err);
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

    /*const chat = await message.getChat()
    await chat.sendStateTyping()
    const keepTyping = setInterval(() => {
    chat.sendStateTyping();
    }, 20000);
    response_gpt = await chatgpt_response(message.body)
    chat.sendMessage(`${response_gpt}`)
    clearInterval(keepTyping);
    console.log("✅ Respuesta enviada")*/

});



process.on('SIGINT', () => {
    console.log('🔌 Cerrando bot de WhatsApp...');
    client.destroy(); // Cierra sesión y libera recursos
    process.exit();
});


// Iniciar cliente
client.initialize();