# Stasis — Python / BotMine test

This is a separate experimental implementation. The original Mineflayer
version at the repository root is unchanged.

## What this test does

- Connects to a Minecraft Java server using BotMine.
- Uses offline-mode (cracked-server) login, so use it only on a server you
  control with `online-mode=false`.
- Prints basic player, kick, death, and disconnect-related events exposed by
  BotMine.
- Waits until interrupted and then asks the bot to leave cleanly.

It deliberately does **not** run periodic movement, swinging, or other
idle-activity loops.

## Requirements

- Python 3.10+
- A Java Edition server you control
- BotMine 0.1.0

BotMine is a native Python library and does not require Node.js or Mineflayer.
Its published package documents offline-mode login and protocol versions
through 26.1.2.

## Install

From this directory:

```bash
python -m venv .venv
```

Activate the environment, then:

```bash
python -m pip install -r requirements.txt
```

Copy `.env.example` to `.env` and set the server hostname and public Java
port. The script reads environment variables directly; if your host does not
load `.env` files automatically, enter these variables in its environment
settings.

## Run

```bash
python main.py
```

## Server version note

The test server previously discussed is Paper 26.3. BotMine documents support
through 26.1.2, so this test pins the client protocol to 26.1.2 and relies on
the server's ViaVersion/ViaBackwards setup for translation. This is not a
guarantee that the combination will work; the actual connection log will tell
us. If the server rejects the protocol, save the complete kick/error output.

## Memory test

First confirm that the bot can join and remain connected. Then measure its
resident memory on the hosting platform. Do not assume it fits a 256 MB limit
until the host reports actual usage.

## Safety / configuration

- Never commit your real `.env` file, account tokens, or server credentials.
- Offline-mode servers do not authenticate usernames. Keep this test server
  private and do not use a username that belongs to another player.
- This directory is experimental; it does not replace the original Stasis
  implementation.
