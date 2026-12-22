require('dotenv').config();

function readInteger(name, fallback, minimum, maximum) {
  const raw = process.env[name];
  if (raw == null || raw.trim() === '') return fallback;

  const value = Number.parseInt(raw.trim(), 10);
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    console.warn(`[Config] Invalid ${name}; using ${fallback}.`);
    return fallback;
  }

  return value;
}

module.exports = {
  serverIp: process.env.MC_SERVER_IP?.trim() || '127.0.0.1',
  serverPort: readInteger('MC_SERVER_PORT', 25565, 1, 65535),
  botUsername: process.env.MC_BOT_USERNAME?.trim() || 'Aditto',
  botAuth: process.env.MC_BOT_AUTH?.trim() || 'offline',
  loginPassword: process.env.MC_LOGIN_PASSWORD || '',
  botVersion: process.env.MC_BOT_VERSION?.trim() || '',
  afkWalk: process.env.MC_AFK_WALK === 'true',
  viewDistance: readInteger('MC_VIEW_DISTANCE', 2, 2, 32)
};
