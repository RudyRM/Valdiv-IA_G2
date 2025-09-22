// mongo.js
import { MongoClient } from 'mongodb';

const mongoUri = process.env.MONGO_URI || 'mongodb://admin:adminpass@mongo:27017/chatdb?authSource=admin';

const client = new MongoClient(mongoUri);
await client.connect();

const db = client.db('chatdb');
export default db;
