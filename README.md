# Stasis

Stasis is a small Minecraft Java Edition test bot built with [Mineflayer](https://github.com/PrismarineJS/mineflayer).

## Requirements

- Node.js 22 or newer
- A Minecraft Java Edition server you are allowed to connect to
- Network access from the bot host to the server address and Java port

## Minecraft version compatibility

This project uses Mineflayer 4.39.1. The official Mineflayer release supports Minecraft through 26.1, including 1.21.11.

For a newer server such as 26.3, configure the server with matching, current releases of **ViaVersion** and **ViaBackwards**, then set `MC_BOT_VERSION=1.21.11`. ViaBackwards is the component that allows an older Java client protocol to connect to a newer server. Keep the ViaVersion and ViaBackwards releases on the same release channel.

If the server does not have a compatible translation layer, do not force a different protocol version and assume it will work. Check the Mineflayer compatibility list first.

## Installation

```bash
npm install
```

Copy `.env.example` to `.env`, then set the server address and port:

```bash
cp .env.example .env
```

Edit these values:

| Variable | Default | Purpose |
| --- | --- | --- |
| `MC_SERVER_IP` | `your_minecraft_server_address` | Server hostname or IP |
| `MC_SERVER_PORT` | `25565` | Java server port |
| `MC_BOT_USERNAME` | `Stasis` | Bot username |
| `MC_BOT_AUTH` | `offline` | Mineflayer auth mode |
| `MC_BOT_VERSION` | `1.21.11` in the example | Protocol version; blank enables auto-detection |
| `MC_AFK_WALK` | `false` | Enables the optional short movement sequence |
| `MC_VIEW_DISTANCE` | `2` | Requested view distance (2–32) |

Do not commit your real `.env` file or account credentials.

## Start

```bash
npm start
```

The bot logs connection, login, spawn, kick, error, and disconnect events. It retries a disconnected connection after 15 seconds and shuts down cleanly on SIGINT or SIGTERM.

## Authentication warning

Offline authentication is only appropriate when the server is deliberately configured for offline mode and access is controlled. A public server using `online-mode=false` can allow username impersonation. For a public server, use authenticated online mode or a correctly configured authenticated proxy.

## Troubleshooting

- **Connection refused / timeout:** verify the public Java hostname and port from the bot host.
- **Unsupported protocol:** check the configured client version and the server's ViaVersion/ViaBackwards versions.
- **Invalid movement packet:** keep Mineflayer's default physics and block plugins enabled. Avoid replacing internal Mineflayer methods such as `bot.blockAt()`.
- **Authentication failure:** confirm the server's authentication mode. Never share account passwords or access tokens in logs or chat.

## License

MIT. See [LICENSE](LICENSE).
