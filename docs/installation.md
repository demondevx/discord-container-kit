# Installation & Setup

Install `discord-container-kit` using your favorite package manager:

```bash
# npm
npm install discord-container-kit

# pnpm
pnpm add discord-container-kit

# yarn
yarn add discord-container-kit
```

## Requirements

- **Node.js `>= 20.0.0`**
- **`discord.js >= 14.19.0`** recommended (for native `interaction.reply(card.toReply())` support).
  - *Using an older `discord.js` (`14.18.x`) or a custom REST client?* You can still use `card.toJSON()` directly with `Routes.interactionCallback` or any HTTP client — `discord-container-kit` has **zero runtime dependencies**!

## ESM & CommonJS Support

Both ESM (`import`) and CommonJS (`require`) are fully supported with strict TypeScript definitions out of the box:

```ts
// ESM / TypeScript
import { Container, Button } from "discord-container-kit";

// CommonJS
const { Container, Button } = require("discord-container-kit");
```

## Optional Startup Configuration

By default, `discord-container-kit` runs silently with zero console logs during component building, and checks npm once in the background at startup to notify you if an update is available. You can customize both behaviors at your bot's entry point:

```ts
import { configure } from "discord-container-kit";

configure({
  debug: false,       // Set true (or env DCK_DEBUG=1) for serialization logs
  checkUpdates: true, // Set false (or env DCK_NO_UPDATE_CHECK=1) to disable update checks
});
```
