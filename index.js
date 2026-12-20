const mineflayer = require('mineflayer');
const config = require('./config');

const RECONNECT_DELAY_MS = 15000;
const LOOP_INTERVAL_MS = 30000;

let bot = null;
let loopState = null;
let reconnectTimer = null;
let shuttingDown = false;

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
      // Keep Mineflayer's normal physics and built-in plugins enabled.
      // Disabling physics while also sending movement can produce invalid
      // position updates; replacing blockAt() also breaks normal world logic.
      physicsEnabled: true,
      viewDistance: config.viewDistance
    });
  } catch (error) {
    console.error('[Minecraft] Could not create bot:', error.message);
    scheduleReconnect();
    return;
  }

  bot = currentBot;

  currentBot.once('login', () => {
    console.log(`[Minecraft] Login successful as ${currentBot.username}.`);
  });

  currentBot.once('spawn', () => {
    if (bot !== currentBot || shuttingDown) return;

    console.log(
      `[Minecraft] Spawned as ${currentBot.username}. Walk=${config.afkWalk}, ViewDistance=${config.viewDistance}`
    );
    startMinecraftLoop(currentBot);
  });

  currentBot.on('death', () => {
    if (bot !== currentBot || shuttingDown) return;

    console.log('[Minecraft] Bot died. Requesting respawn...');
    try {
      currentBot.respawn();
    } catch (error) {
      console.warn('[Minecraft] Respawn request failed:', error.message);
    }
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

    stopMinecraftLoop();
    bot = null;

    if (!shuttingDown) scheduleReconnect();
  });
}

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

function startMinecraftLoop(currentBot) {
  stopMinecraftLoop();

  const state = {
    bot: currentBot,
    interval: null,
    timeouts: new Set(),
    busy: false
  };
  loopState = state;

  function scheduleForThisConnection(callback, delay) {
    const timer = setTimeout(() => {
      state.timeouts.delete(timer);
      if (loopState !== state || bot !== currentBot || shuttingDown) return;
      callback();
    }, delay);

    state.timeouts.add(timer);
  }

  state.interval = setInterval(async () => {
    if (
      loopState !== state ||
      bot !== currentBot ||
      !currentBot.entity ||
      shuttingDown ||
      state.busy
    ) {
      return;
    }

    state.busy = true;

    try {
      const yaw = currentBot.entity.yaw + (Math.random() - 0.5) * 0.5;
      const pitch = (Math.random() - 0.5) * 0.2;

      await currentBot.look(yaw, pitch, true);

      if (loopState !== state || bot !== currentBot || shuttingDown) return;

      currentBot.swingArm('right');

      if (config.afkWalk) {
        currentBot.setControlState('forward', true);

        scheduleForThisConnection(() => {
          currentBot.setControlState('forward', false);
          currentBot.setControlState('back', true);

          scheduleForThisConnection(() => {
            currentBot.setControlState('back', false);
          }, 500);
        }, 500);
      }
    } catch (error) {
      console.warn('[Minecraft] Scheduled action failed:', error.message);
      try {
        currentBot.clearControlStates();
      } catch {
        // The connection may already have closed.
      }
    } finally {
      state.busy = false;
    }
  }, LOOP_INTERVAL_MS);
}

function stopMinecraftLoop() {
  if (!loopState) return;

  const state = loopState;
  loopState = null;

  if (state.interval) clearInterval(state.interval);

  for (const timer of state.timeouts) {
    clearTimeout(timer);
  }
  state.timeouts.clear();

  try {
    state.bot.clearControlStates();
  } catch {
    // The bot may already be disconnected.
  }
}

function cleanup() {
  if (shuttingDown) return;

  shuttingDown = true;
  console.log('[Minecraft] Shutting down...');

  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }

  stopMinecraftLoop();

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
