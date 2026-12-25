configDotenv();
import {app} from "./src/index.js"
import {configDotenv} from "dotenv";
import { connectToMongo } from "./src/config/db.js";

const port = process.env.PORT;


const startServer = async() => { 
    try {
    connectToMongo();
    app.listen(port, () => {
    console.log(`Server is running on port : ${port}`);
})
} catch (error) {
  console.log("Failed");  
}}

startServer();