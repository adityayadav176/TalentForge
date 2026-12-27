
import mongoose from "mongoose";

async function connectToMongo() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB Successfully");
    } catch (error) {
        console.error("Failed to connect to DB:", error.message);
        throw error;
    }
}

export { connectToMongo };
