// mongo-init/init.js
db = db.getSiblingDB('chatdb'); // crea la base de datos chatdb

db.createCollection('conversations');
db.conversations.createIndex({ user_id: 1, session_id: 1 });

// ejemplo de documento
db.conversations.insertOne({
  user_id: "matiasbernoulli@ejemplo.com",
  session_id: "matiasbernoulli@ejemplo.com",
  messages: [
    { role: "user", content: "Hola", timestamp: new Date() },
    { role: "assistant", content: "Hola, ¿cómo puedo ayudarte?", timestamp: new Date() }
  ],
  created_at: new Date(),
  updated_at: new Date()
});
