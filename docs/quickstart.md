# Quickstart Guide

Build and send your first Discord Components V2 Container in under 60 seconds!

## 1. Basic Slash Command Reply

With `discord.js` v14.19+, `.toReply()` automatically sets `MessageFlags.IsComponentsV2` (`32768`) — and adds `MessageFlags.Ephemeral` (`64`) when you pass `{ ephemeral: true }`:

```ts
import { Container, Button } from "discord-container-kit";

export async function execute(interaction) {
  const card = new Container()
    .accent("blurple")
    .section(
      ["## 👋 Hello World!", "Welcome to Discord Components V2."],
      interaction.user.displayAvatarURL()
    )
    .divider()
    .buttons(
      Button.primary("ping_btn", "Click Me", "⚡"),
      Button.link("https://github.com/demondevx/discord-container-kit", "GitHub")
    );

  await interaction.reply(card.toReply({ ephemeral: true }));
}
```

## 2. Updating a Container on Button Click

When handling a button or select menu interaction, use `.toUpdate()` with `interaction.update(...)` (or `interaction.editReply(...)` if deferred):

```ts
export async function handleButton(interaction) {
  if (interaction.customId !== "ping_btn") return;

  const updated = Container.success("Button Clicked!", `Clicked by <@${interaction.user.id}>`);
  await interaction.update(updated.toUpdate());
}
```

## 3. Sending to a Channel or Webhook

Use `.toMessage()` when sending to a channel, DM, or webhook:

```ts
await channel.send(
  Container.info("Server Maintenance", "Scheduled restart in 10 minutes.").toMessage({
    silent: true, // Suppresses push notifications
  })
);
```

## 4. Fallback for Older `discord.js` (`<= 14.18`)

If your bot uses an older `discord.js` version that strips unknown message flags, send the payload directly via `client.rest`:

```ts
import { Routes } from "discord.js";

await interaction.client.rest.post(
  Routes.interactionCallback(interaction.id, interaction.token),
  {
    body: {
      type: 4, // 4 = Reply, 7 = Update component message
      data: card.toReply({ ephemeral: true }),
    },
  }
);
```
