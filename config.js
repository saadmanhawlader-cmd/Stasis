require('dotenv').config();

const rawPort = process.env.MC_SERVER_PORT ? process.env.MC_SERVER_PORT.trim() : '';
const parsedPort = parseInt(rawPort, 10);
const serverPort = isNaN(parsedPort) ? 25565 : parsedPort;

module.exports = {
  serverIp: process.env.MC_SERVER_IP || '127.0.0.1',
  serverPort: serverPort,
  botUsername: process.env.MC_BOT_USERNAME || 'Stasis',
  botAuth: process.env.MC_BOT_AUTH || 'offline',
  botVersion: process.env.MC_BOT_VERSION || ''
};
