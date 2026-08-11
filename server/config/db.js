const mongoose = require('mongoose');

const connectDB = async () => {
  try {
     console.log("MONGODB_URI exists:", !!process.env.MONGODB_URI);
       
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log("Database:", conn.connection.name);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
