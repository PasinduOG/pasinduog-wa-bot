import { configDotenv } from "dotenv";
configDotenv();

export const config = {
    port: process.env.PORT,
    botName: process.env.BOT_NAME,
    sessionPath: './auth_info',
    logLevel: 'info'
};