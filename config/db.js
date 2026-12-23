const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hireguard');
    console.log(`[Database] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[Database Error] ${error.message}`);
    // In dev mode without local mongo, log warning instead of hard crash
    if (process.env.NODE_ENV !== 'production') {
      console.warn('[Database] Running in fallback mode. Ensure MongoDB is running for persistent storage.');
    } else {
      process.exit(1);
    }
  }
};

module.exports = connectDB;

