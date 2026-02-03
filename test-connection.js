// Quick test script to verify MongoDB connection
require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in .env file');
  process.exit(1);
}

console.log('Testing MongoDB connection...');
console.log('Connection string (hidden password):', MONGODB_URI.replace(/:[^:@]+@/, ':****@'));

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully!');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:');
    console.error(err.message);
    if (err.message.includes('Authentication failed')) {
      console.error('\n💡 Authentication failed - Check:');
      console.error('   1. Username is correct in MongoDB Atlas');
      console.error('   2. Password is correct');
      console.error('   3. Password special characters are URL-encoded (@ = %40)');
    }
    process.exit(1);
  });
