"""Stasis Python connection test using BotMine.

This is intentionally a connection/logging test only. It does not run an
idle-activity loop or attempt to bypass hosting-provider idle policies.
"""
import os
import sys

import botmine


def read_port() -> int:
    raw = os.getenv("MC_SERVER_PORT", "25565").strip()
    try:
        port = int(raw)
    except ValueError as exc:
        raise SystemExit("MC_SERVER_PORT must be an integer.") from exc
    if not 1 <= port <= 65535:
        raise SystemExit("MC_SERVER_PORT must be between 1 and 65535.")
    return port


def main() -> None:
    host = os.getenv("MC_SERVER_IP", "127.0.0.1").strip()
    username = os.getenv("MC_BOT_USERNAME", "Stasis").strip()
    version = os.getenv("MC_BOT_VERSION", "26.1.2").strip()

    if not host:
        raise SystemExit("Set MC_SERVER_IP to your Java server hostname.")

    port = read_port()
    if not username:
        raise SystemExit("MC_BOT_USERNAME cannot be empty.")

    print(f"[Stasis/Python] Connecting as {username} to {host}:{port}")
    print(f"[Stasis/Python] BotMine protocol version: {version}")
    print("[Stasis/Python] Offline-mode login; use only on your own test server.")

    bot = botmine.Bot(
        host,
        port,
        nickname=username,
        version=version,
    )

    bot.on("join", lambda player: print(f"[Minecraft] Player joined: {player}"))
    bot.on("leave", lambda player: print(f"[Minecraft] Player left: {player}"))
    bot.on("kicked", lambda reason: print(f"[Minecraft] Kicked: {reason}"))
    bot.on("death", lambda message: print(f"[Minecraft] Death event: {message}"))
    bot.on("respawn", lambda: print("[Minecraft] Respawn event received."))

    try:
        # BotMine's documented entry point for starting/restarting the session.
        bot.reconnect(True)
        print("[Stasis/Python] Connection started. Press Ctrl+C to stop.")
        bot.wait()
    except KeyboardInterrupt:
        print("\n[Stasis/Python] Stopping...")
    finally:
        try:
            bot.leave()
        except Exception as exc:
            print(f"[Stasis/Python] Disconnect cleanup: {exc}", file=sys.stderr)


if __name__ == "__main__":
    main()
