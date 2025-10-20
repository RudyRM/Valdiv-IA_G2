// mongo-init/init.js

// Cambiar a la base de datos de chat
db = db.getSiblingDB("chatdb");

// Colección de sesiones
db.createCollection("sessions");
db.sessions.createIndex({ user_id: 1, updated_at: -1 });

// Colección de mensajes
db.createCollection("messages");
db.messages.createIndex({ session_id: 1, timestamp: 1 });

