import mongoose from "mongoose"

async function connectToMongo() {
    try {
        mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to Db Successfully");
    } catch (error) {
        console.log("Failed to connected to DB");
    }
}

export {connectToMongo};