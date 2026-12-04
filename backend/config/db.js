const mongoose = require('mongoose');

const DB_NAME = 'comp3123_assignment2';

async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI, { dbName: DB_NAME });
  const { logger } = require('../utils/logger');
  logger.info('database connected', { database: DB_NAME });
}

module.exports = connectDB;
