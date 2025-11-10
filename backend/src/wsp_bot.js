import pkg from 'whatsapp-web.js';
const { Client, LocalAuth } = pkg;

import qrcode from 'qrcode-terminal';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Para obtener __dirname en ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
        
        // Crear directorio para audios si no existe
        const audioDir = path.join(__dirname, 'audios');
        if (!fs.existsSync(audioDir)) {
            fs.mkdirSync(audioDir, { recursive: true });
            console.log(`📁 Directorio de audios creado: ${audioDir}`);
        }
        
        // Generar nombre único para el archivo
        const filename = `audio_${Date.now()}${extension}`;
        const filepath = path.join(audioDir, filename);
        
        // Guardar el audio en el sistema de archivos
        fs.writeFileSync(filepath, buffer);
        console.log(`💾 Audio guardado en: ${filepath}`);
        console.log(`   Tamaño: ${buffer.length} bytes`);
        
        // Enviar la ruta del archivo a la API
        console.log(`📤 Enviando ruta del audio a API de transcripción...`);
        console.log(`   URL: http://localhost:4005/api/audio`);
        console.log(`   Path: ${filepath}`);
        
        const response = await fetch('http://localhost:4005/api/audio', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                audio: "${filepath} ",
                file: filepath,
                mimetype: media.mimetype
            })
            
        });
        
        
        console.log(`📥 Respuesta recibida con status: ${response.status}`);
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error(`❌ Error de API: ${errorText}`);
            throw new Error(`API respondió con status ${response.status}: ${errorText}`);
        }
        
        const result = await response.json();
        console.log('✅ Transcripción recibida:', result);
        
        // Opcional: Eliminar el archivo después de transcribirlo
        fs.unlinkSync(filepath);
        console.log(`🗑️ Archivo temporal eliminado`);
        
        return result.text || result.transcription || 'No se pudo transcribir el audio';
        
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
                const transcription = await transcribeAudio(media);
                console.log(`📝 Transcripción: ${transcription}`);
            }
            else {
                message.reply("No se pudo descargar mensaje");
            }
        }
        catch(err){
            console.error(err);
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