const mongoose = require("mongoose");

async function connectDB(){
   const uri = process.env.MONGODB_URI || process.env.MONGODB_URL || "mongodb://127.0.0.1:27017/devnotesproject";
   const options = {
      serverSelectionTimeoutMS: 5000,
   };
   if (uri.startsWith("mongodb+srv://") && new URL(uri).pathname.length <= 1) {
      options.dbName = "devnotesproject";
   }
   await mongoose.connect(uri, options);
   console.log("Database is connected");
}


module.exports = connectDB;






