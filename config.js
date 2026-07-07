require('dotenv').config();

const rawPort = process.env.MC_SERVER_PORT ? process.env.MC_SERVER_PORT.trim() : '';
const parsedPort = parseInt(rawPort, 10);
const serverPort = isNaN(parsedPort) ? 25565 : parsedPort;

module.exports = {
  serverIp: process.env.MC_SERVER_IP || '127.0.0.1',
  serverPort: serverPort,
  botUsername: process.env.MC_BOT_USERNAME || 'Stasis',
  botAuth: process.env.MC_BOT_AUTH || 'offline',
  botVersion: process.env.MC_BOT_VERSION || '',
  afkWalk: process.env.MC_AFK_WALK === 'true', // Default to false for optimization
  viewDistance: parseInt(process.env.MC_VIEW_DISTANCE, 10) || 2, // Default to 2 for optimization
  disableChat: process.env.MC_DISABLE_CHAT !== 'false', // Default to true (disabled)
  disableBlocks: process.env.MC_DISABLE_BLOCKS !== 'false' // Default to true (disabled)
};
