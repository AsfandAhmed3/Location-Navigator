const mongoose = require('mongoose');
const env = require('./env');

let memoryServer = null;

// Cache connection across Vercel serverless warm invocations
const cached = globalThis.__mongooseCache || { conn: null, promise: null };
globalThis.__mongooseCache = cached;

async function connectDB(uriOverride) {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  let uri = uriOverride || env.mongodbUri;

  if (!uri || env.useInMemoryDb) {
    if (env.isProduction && !uri) {
      throw new Error('MONGODB_URI is required in production.');
    }
    const { MongoMemoryServer } = require('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('[DB] Using in-memory MongoDB instance for local development/testing.');
  }

  if (!cached.promise) {
    mongoose.set('strictQuery', true);
    cached.promise = mongoose
      .connect(uri, {
        serverSelectionTimeoutMS: 8000,
        socketTimeoutMS: 45000,
        maxPoolSize: 10,
      })
      .then((m) => {
        console.log('[DB] Connected to MongoDB successfully.');
        return m.connection;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}

async function disconnectDB() {
  cached.conn = null;
  cached.promise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
