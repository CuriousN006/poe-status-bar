# Poe Balance Status Bar (VS Code/Antigravity Extension)

Displays your remaining Poe API balance in the Status Bar.

## Credits
This project is a VS Code extension port of the excellent CLI tool [poe-balance](https://github.com/rsnemmen/poe-balance) by **rsnemmen**. 

While the original tool is written in Python, this extension is a ground-up rewrite in JavaScript to provide real-time monitoring within the IDE.

## Features
- **Real-time Monitoring**: Shows your balance as a percentage (based on 1M points).
- **Auto-Update**: Updates every 60 seconds (configurable).
- **Manual Refresh**: Click the status bar item to update immediately.

## Configuration
Requires the `POE_API_KEY` environment variable to be set.
- `poeBalance.updateInterval`: Change the update frequency (in seconds).

---
*Inspired by [poe-balance](https://github.com/rsnemmen/poe-balance).*
