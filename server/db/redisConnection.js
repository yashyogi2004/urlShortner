const { createClient } = require('redis');
const dotenv = require('dotenv');
dotenv.config();

const client = createClient({
    username: process.env.USER_REDIS,
    password: process.env.PASSWORD,
    socket: {
        host: process.env.HOST,
        port: process.env.PORT_REDIS
    }
});

client.on('error', err => console.log('Redis Client Error', err));
//  client.connect();
const connectRedis = async () => {
    try {
        await client.connect();
        console.log("Redis connected successfully");
    } catch (error) {
        console.error("Redis connection error:", error);
        process.exit(1); // Exit process with failure
    }
};
connectRedis();
module.exports = {client};

