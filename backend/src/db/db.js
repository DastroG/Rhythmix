import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

async function connectDB() {
    try {
       await mongoose.connect(process.env.MONGO_URI)

       console.log("Database connected successfully");
       
    } catch (err){
        console.log("Database connection error: ", err);
    }
}

export default connectDB;