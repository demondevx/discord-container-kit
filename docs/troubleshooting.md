# Troubleshooting & FAQ

## 1. "Invalid Form Body" or Container Not Rendering

- **Cause A: Mixing legacy `content` or `embeds` with Components V2.**
  Once `MessageFlags.IsComponentsV2` (`32768`) is enabled on a message, Discord **forbids** top-level `content: "..."` and `embeds: [...]`. Put all text inside `.text(...)` / `.section(...)` instead — or simply use `card.toReply()` / `card.toMessage()` which builds a clean payload automatically!
- **Cause B: Exceeding Discord's component limits.**
  Discord enforces max **10 direct children** per `Container`, max **40 total components** per message, and max **4,000 total characters** across all `TextDisplay` blocks. Tip: use `.lines("Line 1", "Line 2")` instead of multiple `.text()` calls to combine lines into 1 component slot!
- **Cause C: Outdated `discord.js` (`<= 14.18.x`).**
  Upgrade to `discord.js@^14.19.0` (`npm i discord.js@latest`) so `interaction.reply(card.toReply())` preserves `MessageFlags.IsComponentsV2`, or use `interaction.client.rest.post(...)` as shown in [quickstart.md](./quickstart.md).

## 2. "This interaction failed" When Clicking Buttons or Dropdowns

Every interactive `customId` (`Button` or `Select`) must be acknowledged in your `interactionCreate` listener within 3 seconds using `interaction.reply(...)`, `interaction.update(...)`, or `interaction.deferUpdate()`.

## 3. File Component Shows Broken Attachment

Discord's `File` component (`Type 13`) requires the file to actually be uploaded in the message's `files` array:

```ts
import { AttachmentBuilder } from "discord.js";
import { Container } from "discord-container-kit";

const attachment = new AttachmentBuilder(Buffer.from("Hello!"), { name: "notes.txt" });

const card = new Container()
  .heading("Download Attachment")
  .file("notes.txt"); // Automatically maps to "attachment://notes.txt"

await interaction.reply(card.toReply({ files: [attachment] }));
```

## 4. How Do I Turn Debug Logs or Update Warnings On / Off?

- **Debug logs are OFF by default** (`debug: false`).
  - Turn them ON globally with `setDebug(true)` or `configure({ debug: true })` (or env `DCK_DEBUG=1`).
  - Inspect a single component inline with `card.debug("MyCard")`.
- **Startup update check is ON by default** (non-blocking, skipped in tests/CI).
  - Turn it OFF with `configure({ checkUpdates: false })` at entry, or set env `DCK_NO_UPDATE_CHECK=1`.
