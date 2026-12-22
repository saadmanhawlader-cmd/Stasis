const mineflayer = require('mineflayer');
const config = require('./config');

const RECONNECT_DELAY_MS = 15000;

let bot = null;
let reconnectTimer = null;
let shuttingDown = false;

function formatReason(reason) {
  if (reason == null || reason === '') return 'No reason supplied';
  if (typeof reason === 'string') return reason;

  try {
    return JSON.stringify(reason);
  } catch {
    return String(reason);
  }
}

function scheduleReconnect() {
  if (shuttingDown || reconnectTimer) return;

  console.log(`[Minecraft] Reconnecting in ${RECONNECT_DELAY_MS / 1000} seconds...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectMinecraft();
  }, RECONNECT_DELAY_MS);
}

function connectMinecraft() {
  if (shuttingDown || bot || reconnectTimer) return;

  console.log(
    `[Minecraft] Connecting ${config.botUsername} to ${config.serverIp}:${config.serverPort}...`
  );

  let currentBot;

  try {
    currentBot = mineflayer.createBot({
      host: config.serverIp,
      port: config.serverPort,
      username: config.botUsername,
      auth: config.botAuth,
      version: config.botVersion || undefined,
      // Leave Mineflayer's normal physics and protocol handling enabled.
      physicsEnabled: true,
      viewDistance: config.viewDistance
    });
  } catch (error) {
    console.error('[Minecraft] Could not create bot:', error.message);
    scheduleReconnect();
    return;
  }

  bot = currentBot;

  let authCommandSent = false;

  currentBot.on('messagestr', (message, position) => {
    if (bot !== currentBot || shuttingDown || authCommandSent) return;

    // LoginSecurity sends authentication prompts as server/system messages.
    if (position !== 'system' && position !== 'game_info') return;

    if (!config.loginPassword) {
      if (/\\b(register|login)\\b/i.test(message)) {
        console.warn('[Auth] LoginSecurity prompt detected, but MC_LOGIN_PASSWORD is not configured.');
      }
      return;
    }

    let command = null;
    if (/\\b(register|registering|please\\s+register)\\b/i.test(message)) {
      command = `/register ${config.loginPassword}`;
    } else if (/\\b(login|log\\s*in|authenticate)\\b/i.test(message)) {
      command = `/login ${config.loginPassword}`;
    }

    if (!command) return;

    authCommandSent = true;
    const commandName = command.startsWith('/register') ? 'register' : 'login';
    console.log(`[Auth] LoginSecurity requested authentication; sending /${commandName}.`);
    currentBot.chat(command);
  });

  currentBot.once('login', () => {
    console.log(`[Minecraft] Login successful as ${currentBot.username}.`);
  });

  currentBot.once('spawn', () => {
    if (bot !== currentBot || shuttingDown) return;
    console.log(`[Minecraft] Spawned as ${currentBot.username}. No scripted movement is enabled.`);
  });

  currentBot.on('death', () => {
    if (bot !== currentBot || shuttingDown) return;
    console.log('[Minecraft] Bot died; waiting for the server to handle respawn.');
  });

  currentBot.on('kicked', (reason) => {
    console.warn('[Minecraft] Kicked by server:', formatReason(reason));
  });

  currentBot.on('error', (error) => {
    console.error('[Minecraft] Connection error:', error.message);
  });

  currentBot.on('end', (reason) => {
    console.log('[Minecraft] Connection ended:', formatReason(reason));
    if (bot !== currentBot) return;

    bot = null;
    if (!shuttingDown) scheduleReconnect();
  });
}

function cleanup() {
  if (shuttingDown) return;

  shuttingDown = true;
  console.log('[Minecraft] Shutting down...');

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  const currentBot = bot;
  bot = null;

  if (currentBot) {
    try {
      currentBot.quit('Stasis shutting down');
    } catch (error) {
      console.warn('[Minecraft] Error while disconnecting:', error.message);
    }
  }
}

process.once('SIGINT', cleanup);
process.once('SIGTERM', cleanup);

console.log('Starting Stasis...');
connectMinecraft();
