
import * as dotenv from "dotenv";
dotenv.config();
// console.log(process.env);
const { URI, PORT,SECRET_ACCESS_TOKEN } = process.env;


export { URI, PORT,SECRET_ACCESS_TOKEN };


