const mineflayer = require('mineflayer');
const config = require('./config');

let bot = null;
let loopInterval = null;

function connectMinecraft() {
  console.log(`[Minecraft] Connecting bot ${config.botUsername} to ${config.serverIp}:${config.serverPort}...`);

  //turn this off since its unnessesary and just wasting resources
  bot = mineflayer.createBot({
    host: config.serverIp,
    port: config.serverPort,
    username: config.botUsername,
    auth: config.botAuth,
    version: config.botVersion || undefined,
    plugins: {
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
      scoreboard: false,
      sound: false,
      tablist: false,
      team: false,
      title: false,
      villager: false
    }
  });

  bot.once('spawn', () => {
    console.log(`[Minecraft] Spawned successfully as ${bot.username}. AFK sequence active.`);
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

//just basic sequence so the server will not disconnect the bot for inactivity
function startMinecraftLoop() {
  if (loopInterval) clearInterval(loopInterval);
  loopInterval = setInterval(async () => {
    if (!bot || !bot.entity) return;

    console.log('[AFK] Performing keep-alive actions (look, swing, walk)...');
    try {
      //look around slightly
      const yaw = bot.entity.yaw + (Math.random() - 0.5) * 0.5;
      const pitch = (Math.random() - 0.5) * 0.2;
      await bot.look(yaw, pitch, true);

      //lwing arm
      bot.swingArm('right');

      //walk a bit forward then backward to keep active and avoid AFK/floating kicks
      bot.setControlState('forward', true);
      setTimeout(() => {
        if (bot && bot.setControlState) {
          bot.setControlState('forward', false);
          bot.setControlState('back', true);
          setTimeout(() => {
            if (bot && bot.setControlState) {
              bot.setControlState('back', false);
            }
          }, 500);
        }
      }, 500);
    } catch (err) {
      console.warn('[AFK] Keep-alive action failed:', err.message);
    }
  }, 30000); //run every 30 seconds directly to minimize CPU wakeup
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
