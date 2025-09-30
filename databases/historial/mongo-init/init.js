// mongo-init/init.js

// Cambiar a la base de datos de chat
db = db.getSiblingDB("chatdb");

// Colección de sesiones
db.createCollection("sessions");
db.sessions.createIndex({ user_id: 1, updated_at: -1 });

// Ejemplo de documento en sessions
db.sessions.insertOne({
  session_id: "session_12345",
  user_id: "matiasbernoulli@ejemplo.com",
  status: "active",
  metadata: {
    device: "web",
    ip: "192.168.1.1"
  },
  created_at: new Date(),
  updated_at: new Date()
});

// Colección de mensajes
db.createCollection("messages");
db.messages.createIndex({ session_id: 1, timestamp: 1 });

// Ejemplo de documentos en messages
db.messages.insertMany([
  {
    session_id: "session_12345",
    role: "user",
    content: "Hola",
    message_id: 1,
    timestamp: new Date()
  },
  {
    session_id: "session_12345",
    role: "assistant",
    content: "Hola, ¿cómo puedo ayudarte?",
    message_id: 2,
    timestamp: new Date()
  }
]);
