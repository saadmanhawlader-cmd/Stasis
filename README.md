# Stasis — Standalone Minecraft AFK Bot

A lightweight, highly-optimized autonomous Minecraft bot built with **[Mineflayer](https://github.com/PrismarineJS/mineflayer)**. Stasis is specifically designed to keep players connected to free or offline-mode (cracked) **Minecraft Java Edition** servers, preventing AFK/idle timeouts or server shutdown kicks.

> [!IMPORTANT]
> **Java Edition Only (For Now)**: Stasis only supports Minecraft Java Edition servers. Bedrock Edition servers are not supported natively unless they use GeyserMC to accept Java Edition client connections.

---

## Features

- **Keep-Alive Actions**: Periodically (every 30 seconds) performs natural actions to prevent AFK kicks:
  - Looks around slightly (yaw/pitch changes).
  - Swings its main arm.
  - Walks briefly forward and backward to verify activity.
- **Resilience**:
  - Automatically respawns upon death.
  - Automatically attempts reconnection after 15 seconds if disconnected.
- **Resource Optimization**: Disabled unnecessary Mineflayer physics/environment plugins (anvil, bed, chest, craft, raytracing, etc.) to minimize CPU wakeups and memory usage.

---

## Offline & Cracked Server Support

Stasis is fully compatible with **offline-mode (cracked)** Minecraft servers. 
- Ensure that `MC_BOT_AUTH` is set to `offline` in your configuration.
- A custom username is specified via `MC_BOT_USERNAME`.

> [!NOTE]
> Offline-mode (cracked) connections are fully supported. Ensure that the target server has `online-mode=false` set in its `server.properties`.

---

## Minecraft Version Compatibility

Since **Mineflayer** supports Minecraft up to version **1.21**, you may run into compatibility errors when connecting to servers running newer releases.

If you need the bot to connect to a newer server version:
- Install **[ViaVersion](https://hangar.papermc.io/ViaVersion/ViaVersion)** and **[ViaBackwards](https://hangar.papermc.io/ViaVersion/ViaBackwards)** on the Minecraft server. These plugins allow older client versions (like the bot's 1.21 client) to seamlessly join and keep alive on the latest server versions.

---

## Free 24/7 Deployment (WispByte)

Due to its high optimization and low resource usage, Stasis can be run 24/7 for free on hosting platforms.

You can deploy this bot to **[WispByte](https://wispbyte.com/)**:
1. Create a free account on WispByte.
2. Create a new Node.js server container on the **Free Tier**.
3. Upload the `stasis` folder files (excluding `node_modules`).
4. Configure your `.env` variables via the platform interface or by uploading your `.env` file.
5. Install dependencies and start the bot using the startup command: `npm start`.

---

## System Requirements

Because of aggressive plugin-stripping, Stasis has an extremely low resource footprint, making it ideal for free-tier hosting services:

| Resource | Requirement | Details |
| :--- | :--- | :--- |
| **RAM** | ~35 MB - 60 MB | Runs comfortably on free hosting plans with small memory limits (compared to ~150MB+ for standard Mineflayer bots). |
| **CPU** | < 1% average utilization | Keep-alive actions run on a relaxed 30-second interval to avoid continuous thread wakeups. |
| **Disk Space**| ~15 MB | Minimal footprint including dependencies. |
| **Network** | Low bandwidth | Only processes essential server packets (ignores particles, sounds, scoreboards, and tablists). |

---

## Project Structure

```text
stasis/
├── index.js          # Main entry point and AFK logic
├── config.js         # Configuration loader & parser
├── package.json      # Node.js dependencies (dotenv, mineflayer)
├── .env.example      # Reference configuration template
└── README.md         # This documentation file
```

---

## Setup & Installation

### 1. Prerequisites
Ensure you have **Node.js** (v18 or higher recommended) installed.

### 2. Install Dependencies
Navigate to the `stasis` directory and run:
```bash
npm install
```

### 3. Configuration
Copy the `.env.example` file to `.env`:
```bash
cp .env.example .env
```

Open the newly created `.env` file and set the configuration parameters:

| Environment Variable | Default Value | Description |
| :--- | :--- | :--- |
| `MC_SERVER_IP` | `127.0.0.1` | The hostname or IP address of the Minecraft server. |
| `MC_SERVER_PORT` | `25565` | The port of the Minecraft server. |
| `MC_BOT_USERNAME` | `Stasis` | The username for the bot. |
| `MC_BOT_AUTH` | `offline` | Auth type (`offline` or `microsoft`). |
| `MC_BOT_VERSION` | *None* | Minecraft server version (e.g. `1.21.1`). If left empty, Mineflayer will attempt to auto-negotiate. |

---

## Running the Bot

To start the bot, run:
```bash
npm start
```

### Process Lifecycle & Termination
The bot gracefully handles termination signals (`SIGINT`, `SIGTERM`). On termination, it will stop the keep-alive loop and disconnect cleanly from the server.

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

