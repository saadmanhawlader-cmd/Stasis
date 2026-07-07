const mineflayer = require('mineflayer');
const config = require('./config');

let bot = null;
let loopInterval = null;

function connectMinecraft() {
  console.log(`[Minecraft] Connecting bot ${config.botUsername} to ${config.serverIp}:${config.serverPort}...`);

  const walkEnabled = config.afkWalk;
  const disableBlocks = walkEnabled ? false : config.disableBlocks;

  bot = mineflayer.createBot({
    host: config.serverIp,
    port: config.serverPort,
    username: config.botUsername,
    auth: config.botAuth,
    version: config.botVersion || undefined,
    physicsEnabled: false, // Turn off client-side physics loop to save CPU
    viewDistance: config.viewDistance, // Restrict view distance to minimize chunk/entity processing
    plugins: {
      blocks: !disableBlocks, // Disable chunk loading/parsing if walking is disabled
      chat: !config.disableChat, // Disable chat packet parsing if configured
      inventory: false,
      simple_inventory: false,
      block_actions: false,
      breath: false,
      scoreboard: false,
      team: false,
      spawn_point: false,
      time: false,
      anvil: false,
      bed: false,
      book: false,
      boss_bar: false,
      chest: false,
      command_block: false,
      craft: false,
      creative: false,
      digging: false,
      enchantment_table: false,
      experience: false,
      explosion: false,
      fishing: false,
      furnace: false,
      generic_place: false,
      particle: false,
      place_block: false,
      place_entity: false,
      rain: false,
      ray_trace: false,
      resource_pack: false,
      sound: false,
      tablist: false,
      title: false,
      villager: false
    }
  });

  // Stub out blockAt if block tracking is disabled so internal references don't crash
  if (disableBlocks) {
    bot.blockAt = () => ({});
  }

  bot.once('spawn', () => {
    console.log(`[Minecraft] Spawned successfully as ${bot.username}. AFK sequence active. Optimization settings: Walk=${walkEnabled}, ViewDistance=${config.viewDistance}, DisableBlocks=${disableBlocks}, DisableChat=${config.disableChat}`);
    startMinecraftLoop();
  });

  bot.on('death', () => {
    console.log('[Minecraft] Bot died. Respawning...');
    bot.respawn();
  });

  bot.on('end', (reason) => {
    console.log(`[Minecraft] Disconnected: ${reason}. Reconnecting in 15 seconds...`);
    stopMinecraftLoop();
    setTimeout(connectMinecraft, 15000);
  });

  bot.on('error', (err) => {
    console.error('[Minecraft] Error:', err.message);
  });
}

// Keep-alive sequence to prevent AFK kick with minimal CPU wakeup
function startMinecraftLoop() {
  const walkEnabled = config.afkWalk;
  if (loopInterval) clearInterval(loopInterval);
  loopInterval = setInterval(async () => {
    if (!bot || !bot.entity) return;

    console.log('[AFK] Performing keep-alive actions (look, swing' + (walkEnabled ? ', walk' : '') + ')...');
    try {
      // Look around slightly (yaw & pitch updates)
      const yaw = bot.entity.yaw + (Math.random() - 0.5) * 0.5;
      const pitch = (Math.random() - 0.5) * 0.2;
      await bot.look(yaw, pitch, true);

      // Swing main arm
      bot.swingArm('right');

      // If walk keeping-alive is enabled, briefly run physics to execute the movement
      if (walkEnabled) {
        bot.physicsEnabled = true;
        bot.setControlState('forward', true);
        setTimeout(() => {
          if (bot && bot.setControlState) {
            bot.setControlState('forward', false);
            bot.setControlState('back', true);
            setTimeout(() => {
              if (bot && bot.setControlState) {
                bot.setControlState('back', false);
                bot.physicsEnabled = false; // Disable physics after movement completes
              }
            }, 500);
          } else if (bot) {
            bot.physicsEnabled = false;
          }
        }, 500);
      }
    } catch (err) {
      console.warn('[AFK] Keep-alive action failed:', err.message);
      if (bot && walkEnabled) {
        bot.physicsEnabled = false;
      }
    }
  }, 30000); // Run every 30 seconds to minimize wakeups
}

function stopMinecraftLoop() {
  if (loopInterval) {
    clearInterval(loopInterval);
    loopInterval = null;
  }
}

async function main() {
  console.log('Starting Stasis: Standalone Minecraft AFK Bot...');
  connectMinecraft();
}

const cleanup = () => {
  console.log('Termination signal received. Shutting down...');
  stopMinecraftLoop();
  if (bot) bot.quit();
  process.exit(0);
};

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

main();
