
import { configDotenv } from "dotenv";
configDotenv();

import { app } from "./src/index.js";
import { connectToMongo } from "./src/config/db.js";

const port = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectToMongo();

        app.listen(port, "0.0.0.0", () => {
            console.log(`Server is running on port: ${port}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();
