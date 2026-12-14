---
name: dev
description: Start the local dev server with npm.cmd run dev. Use when the user types /dev or asks to start or run the app locally.
---

# Start the dev server

1. Check that `.env` exists in the project root (only that it exists; do not print its contents). If it is missing, tell the user to create it from `.env.example` and stop.
2. If `node_modules` is missing, run `npm.cmd install` first.
3. If a dev server started earlier in this session is still running, give its URL instead of starting a second one.
4. Run this with the PowerShell tool, with `run_in_background: true`, from the project root:

   ```powershell
   npm.cmd run dev
   ```

5. Read the output and give the user the local URL Vite printed. The port is usually 5173, but Vite picks another if it is taken. If the server failed to start, show the error.

Leave the server running. Stop it only when the user asks.
