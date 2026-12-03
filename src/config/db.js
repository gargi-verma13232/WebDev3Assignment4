const { MongoClient } = require("mongodb");

let db;

async function connectDB() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.DB_NAME || "secure_connect";

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Add it to your .env file.");
  }

  const client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);

  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("notes").createIndex({ owner: 1, createdAt: -1 });

  console.log(`Connected to MongoDB database: ${dbName}`);
  return db;
}

function getDB() {
  if (!db) throw new Error("Database is not connected");
  return db;
}

module.exports = connectDB;
module.exports.getDB = getDB;
