# Copy-Paste Bot Examples

Drop any of these production-ready examples straight into your `discord.js` v14 bot!

---

## 1. Interactive `/help` Menu (Dropdown + Thumbnail + Buttons)

```ts
import { Container, Button } from "discord-container-kit";

export async function execute(interaction) {
  const helpCard = new Container()
    .accent("blurple")
    .section(
      ["## 📚 Help Center", "Choose a command category below to explore features."],
      interaction.client.user.displayAvatarURL()
    )
    .divider()
    .stringSelect(
      "help_category",
      [
        { label: "Moderation", value: "mod", emoji: "🛡️", description: "Ban, kick, mute & AutoMod" },
        { label: "Economy", value: "eco", emoji: "🪙", description: "Daily rewards, shop & gambling" },
        { label: "Music", value: "music", emoji: "🎵", description: "Queues, filters & playlists" },
      ],
      { placeholder: "Select a category..." }
    )
    .buttons(
      Button.secondary("help_ping", "Check Latency", "🏓"),
      Button.link("https://github.com/demondevx/discord-container-kit", "Documentation")
    )
    .footer(`Requested by ${interaction.user.username}`);

  await interaction.reply(helpCard.toReply());
}
```

---

## 2. Paginated Leaderboard (`/leaderboard`)

```ts
import { Container, paginate } from "discord-container-kit";

export async function execute(interaction) {
  const pages = [
    new Container()
      .accent("gold")
      .heading("🏆 Top Players — Page 1")
      .lines("1. **Demon** — `24,500 XP`", "2. **Nova** — `19,200 XP`", "3. **Kai** — `17,850 XP`"),
    new Container()
      .accent("silver")
      .heading("🏆 Top Players — Page 2")
      .lines("4. **Aria** — `14,100 XP`", "5. **Zed** — `12,900 XP`", "6. **Luna** — `11,400 XP`"),
  ];

  await paginate(interaction, pages, {
    showJumpButtons: true,
    time: 90_000,
  });
}
```

---

## 3. Migrating an Existing `EmbedBuilder` to Components V2

```ts
import { EmbedBuilder } from "discord.js";
import { Container, Button } from "discord-container-kit";

export async function sendLegacyAsV2(channel) {
  const legacyEmbed = new EmbedBuilder()
    .setColor(0x57f287)
    .setTitle("System Online")
    .setDescription("All shards connected successfully.")
    .addFields(
      { name: "Shards", value: "4 / 4", inline: true },
      { name: "Memory", value: "118 MB", inline: true }
    )
    .setFooter({ text: "Cluster #1" })
    .setTimestamp();

  const v2Card = Container.fromEmbed(legacyEmbed)
    .buttons(Button.secondary("shard_details", "Inspect Shards", "🔍"));

  await channel.send(v2Card.toMessage());
}
```

---

## 4. Ticket / Bug Report Modal V2 (`/report`)

```ts
import { Modal } from "discord-container-kit";

export async function execute(interaction) {
  const modal = new Modal("bug_report_modal", "Report an Issue")
    .shortInput("title", "Bug Title", { placeholder: "e.g. Rank card not loading" })
    .paragraphInput("details", "What happened?", {
      description: "Include the command you ran and any error message.",
    })
    .fileUpload("evidence", "Attach Screenshots", {
      description: "Optional images or logs (max 3)",
      maxValues: 3,
      required: false,
    })
    .radioGroup("severity", "Impact", [
      { label: "Minor visual glitch", value: "low", default: true },
      { label: "Command completely broken", value: "high" },
    ])
    .checkbox("allow_dm", "Allow staff to DM me for follow-up", { default: true });

  await interaction.showModal(modal.toJSON());
}
```
