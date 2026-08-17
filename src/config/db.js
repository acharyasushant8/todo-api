const mongoose = require('mongoose');

/**
 * Establishes a connection to MongoDB using Mongoose.
 * Exits the process if the connection cannot be established,
 * since the API is unusable without a persistent data store.
 */
async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('[db] MONGODB_URI is not defined. Check your .env file.');
    process.exit(1);
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, {
      // Modern mongoose (6+/7+/8+) no longer needs useNewUrlParser/useUnifiedTopology,
      // but they are harmless to omit; kept out intentionally for clean logs.
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error(`[db] Mongoose connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[db] MongoDB disconnected');
    });
  } catch (err) {
    console.error(`[db] Initial connection failed: ${err.message}`);
    process.exit(1);
  }
}

module.exports = connectDB;
