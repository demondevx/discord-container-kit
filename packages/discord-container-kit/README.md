# discord-container-kit

[![NPM Version](https://img.shields.io/npm/v/discord-container-kit?color=5865F2&label=npm)](https://www.npmjs.com/package/discord-container-kit)
[![NPM Downloads](https://img.shields.io/npm/dt/discord-container-kit?color=57F287&label=downloads)](https://www.npmjs.com/package/discord-container-kit)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-10B981)](https://www.npmjs.com/package/discord-container-kit)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/demondevx/discord-container-kit/blob/main/LICENSE)

**The fastest, cleanest way to build Discord Components V2 & Modals V2 in JavaScript and TypeScript.**

Turn 35 lines of deeply-nested `discord.js` V2 boilerplate into **7 readable lines** — with **zero runtime dependencies**, built-in **Pagination**, one-liner **Alert Presets**, an instant **`EmbedBuilder -> Container` migrator**, and strict compile-time + runtime validation.

---

## ⚡ Why `discord-container-kit` vs Raw `discord.js`?

### ❌ Raw `discord.js` (32 lines of boilerplate)
```ts
import {
  ContainerBuilder, SectionBuilder, TextDisplayBuilder, ThumbnailBuilder,
  SeparatorBuilder, SeparatorSpacingSize, ActionRowBuilder, ButtonBuilder,
  ButtonStyle, MessageFlags,
} from "discord.js";

const container = new ContainerBuilder()
  .setAccentColor(0x5865f2)
  .addSectionComponents(
    new SectionBuilder()
      .addTextDisplayComponents(
        new TextDisplayBuilder().setContent("## 👋 Welcome, Demon!"),
        new TextDisplayBuilder().setContent("Level 42 • Server Booster")
      )
      .setThumbnailAccessory(new ThumbnailBuilder().setURL(user.displayAvatarURL()))
  )
  .addSeparatorComponents(
    new SeparatorBuilder().setDivider(true).setSpacing(SeparatorSpacingSize.Small)
  )
  .addActionRowComponents(
    new ActionRowBuilder<ButtonBuilder>().addComponents(
      new ButtonBuilder().setCustomId("profile").setLabel("Profile").setStyle(ButtonStyle.Primary).setEmoji({ name: "🔥" }),
      new ButtonBuilder().setURL("https://discord.com").setLabel("Website").setStyle(ButtonStyle.Link)
    )
  );

await interaction.reply({
  flags: MessageFlags.IsComponentsV2 | MessageFlags.Ephemeral,
  components: [container],
});
```

### ✅ `discord-container-kit` (8 lines)
```ts
import { Container, Button } from "discord-container-kit";

const card = new Container()
  .accent("blurple")
  .section(["## 👋 Welcome, Demon!", "Level 42 • Server Booster"], user.displayAvatarURL())
  .divider()
  .buttons(
    Button.primary("profile", "Profile", "🔥"),
    Button.link("https://discord.com", "Website")
  );

await interaction.reply(card.toReply({ ephemeral: true }));
```

---

## 📦 Installation

```bash
npm install discord-container-kit
```

- **Zero runtime dependencies** (tiny footprint, ESM + CommonJS dual build, strict `.d.ts` types)
- Works out of the box with **`discord.js` v14.19+** (and raw REST for older setups)
- Requires **Node.js 20+**

---

## 🚀 Feature Highlights

### 1. Every Single Discord V2 & Modal V2 Component Included
Nothing is missing — build any layout directly on `Container` or with standalone builders:

| Category | Components & Shorthands |
| :--- | :--- |
| **Layout** | `Container` (`.accent()`, `.spoiler()`, `.spliceComponents()`), `Section` (`.section()`), `Separator` (`.divider()`, `.space()`), `Collapsible` (`.collapsible()`), `ActionRow` (`.row()`) |
| **Text & Markdown** | `TextDisplay` (`.text()`, `.lines()`, `.heading()`, `.subtext()`, `.footer()`) |
| **Media & Files** | `MediaGallery` (`.gallery()`, `.image()`), `Thumbnail` (`.section(..., url)`), `File` (`.file("report.pdf")`) |
| **Buttons & Menus** | `Button.primary()`, `.secondary()`, `.success()`, `.danger()`, `.link()`, `.premium()`, `OverflowMenu` (`.overflowMenu()`, Section accessory), `MenuActionItem` |
| **All 5 Select Menus** | `StringSelect` (`.stringSelect()`), `UserSelect` (`.userSelect()`), `RoleSelect` (`.roleSelect()`), `MentionableSelect` (`.mentionableSelect()`), `ChannelSelect` (`.channelSelect()`) |
| **Modals V2** | `Modal`, `Label` (Type 18), `TextInput` (Type 4), `FileUpload` (Type 19, with `fileTypes`), `RadioGroup` (Type 21), `CheckboxGroup` (Type 22), `Checkbox` (Type 23), `ColorPicker` (Type 28) |

---

### 2. Full Dashboard Card Example (Dropdowns, Gallery, File & Buttons)
```ts
import { Container, Button, ChannelKind } from "discord-container-kit";

const dashboard = new Container()
  .setColor("emerald")
  .heading("Server Control Panel", 1)
  .section(
    ["### Live Metrics", "**Online:** 1,240 • **Uptime:** 99.98%"],
    "https://cdn.discordapp.com/embed/avatars/0.png"
  )
  .divider()
  .stringSelect("module_picker", [
    { label: "Moderation", value: "mod", emoji: "🛡️", description: "AutoMod & ban logs" },
    { label: "Tickets", value: "tickets", emoji: "<a:sparkle:123456789012345678>" },
  ], { placeholder: "Select a module to configure..." })
  .channelSelect("log_channel", {
    placeholder: "Choose a log channel...",
    channelTypes: [ChannelKind.GuildText],
  })
  .image("https://example.com/analytics-chart.png", { description: "Weekly activity chart" })
  .file("audit-summary.pdf") // Automatically resolves to "attachment://audit-summary.pdf"
  .buttons(
    Button.success("save_cfg", "Save Changes", "✅"),
    Button.danger("reset_cfg", "Reset", "🗑️")
  )
  .when(member.permissions.has("Administrator"), (c) =>
    c.footer("Admin Mode Active")
  );

// Works with interaction.reply(), followUp(), editReply(), update(), and channel.send()!
await interaction.reply(dashboard.toReply({ ephemeral: true }));
```

---

### 3. One-Liner Alert Presets
Stop rewriting success and error embeds across 50 commands:
```ts
import { Container } from "discord-container-kit";

await interaction.reply(Container.success("Settings Saved", "Your log channel has been updated.").toReply({ ephemeral: true }));
await interaction.reply(Container.error("Missing Permissions", "You need `ManageGuild` to run this command.").toReply({ ephemeral: true }));
await interaction.reply(Container.warn("Cooldown Active", "Please wait 5 seconds before trying again.").toReply({ ephemeral: true }));
await interaction.reply(Container.info("Did You Know?", "You can mention channels directly in setup.").toReply());
```

---

### 4. Instant `EmbedBuilder` -> Components V2 Migrator
Upgrading an existing bot from legacy Embeds? Convert any `discord.js` `EmbedBuilder` or raw embed JSON in one line:
```ts
import { Container } from "discord-container-kit";

const v2Card = Container.fromEmbed(existingEmbed)
  .buttons(Button.primary("ack", "Got it!"));

await channel.send(v2Card.toMessage());
```

---

### 5. Built-In Components V2 Pagination
Paginate an array of `Container` pages with automatic collector handling, author-only protection, and auto-disable on timeout:
```ts
import { Container, paginate } from "discord-container-kit";

const pages = [
  new Container().accent("blurple").heading("Leaderboard — Page 1").text("1. Demon — 15,000 XP"),
  new Container().accent("blurple").heading("Leaderboard — Page 2").text("11. Alex — 8,400 XP"),
  new Container().accent("blurple").heading("Leaderboard — Page 3").text("21. Sam — 4,100 XP"),
];

await paginate(interaction, pages, {
  showJumpButtons: true, // Adds ⏮️ First & ⏭️ Last buttons
  ephemeral: false,
  time: 120_000,
});
```

---

### 6. Modals V2 (File Type Filters, Color Picker, Radio Groups & Checkboxes)
```ts
import { Modal } from "discord-container-kit";

const bugModal = new Modal("bug_report", "Submit a Bug Report")
  .shortInput("summary", "Issue Summary", { placeholder: "Brief description..." })
  .fileUpload("screenshots", "Screenshots", {
    maxValues: 3,
    required: false,
    fileTypes: ["image", ".pdf"],
  })
  .colorPicker("tag_color", "Highlight Color", { defaultColor: "blurple" })
  .radioGroup("priority", "Urgency", [
    { label: "Normal", value: "normal", default: true },
    { label: "Critical", value: "critical", description: "Bot is offline or crashing" },
  ])
  .checkbox("dm_updates", "Receive status updates via DM", { default: true });

await interaction.showModal(bugModal.toJSON());
```

### 7. Expandable Collapsibles & Overflow Menus (`discord.js 14.29+` Parity)
```ts
import { Container, OverflowMenu } from "discord-container-kit";

const actions = new OverflowMenu().group("Moderation", (g) =>
  g
    .item("warn", "Warn Member", { emoji: "⚠️" })
    .danger("ban", "Ban Member", { emoji: "🔨" })
    .link("https://discord.com/guidelines", "Guidelines")
);

const card = new Container()
  .accent("blurple")
  .section(["## Server FAQ", "Use the menu or expand a section below."], actions)
  .collapsible((c) =>
    c
      .item("How do I get roles?", "Open the Channels & Roles tab at the top of the server.", {
        expanded: true,
      })
      .item("Need Support?", "Open a ticket in #support.")
  );

await interaction.reply(card.toReply({ ephemeral: true }));
```

---

## 🛠️ Debug Logging & Update Notifications

By default, `discord-container-kit` produces **zero console noise** during serialization. You have full control over diagnostics and version notifications:

```ts
import { configure, setDebug, Container } from "discord-container-kit";

// Optional global configuration (run once at bot startup)
configure({
  debug: false,       // Set true (or DCK_DEBUG=1) to log component serialization metrics
  checkUpdates: true, // Set false (or DCK_NO_UPDATE_CHECK=1) to disable startup npm update notices
});

// Toggle debug mode anytime
setDebug(true);

// Or inspect a single builder inline without enabling global logs:
const reply = new Container()
  .text("## Quick Inspect")
  .debug("InspectTest") // Pretty-prints this container's JSON and continues chaining!
  .toReply();
```

---

## 🎨 Supported Accent Colors

Pass any color name (case-insensitive), `"random"`, Hex code (`"#5865F2"`), RGB tuple (`[88, 101, 242]`), or integer (`0x5865F2`) to `.accent()` / `.setColor()`:

| Color Name | Hex | | Color Name | Hex | | Color Name | Hex |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `blurple` | `#5865F2` | | `green` | `#57F287` | | `red` | `#ED4245` |
| `yellow` | `#FEE75C` | | `fuchsia` | `#EB459E` | | `gold` | `#F1C40F` |
| `aqua` | `#1ABC9C` | | `blue` | `#3498DB` | | `purple` | `#9B59B6` |
| `orange` | `#E67E22` | | `emerald` | `#10B981` | | `rose` | `#F43F5E` |
| `amber` | `#F59E0B` | | `skyblue` | `#38BDF8` | | `violet` | `#8B5CF6` |
| `indigo` | `#4B0082` | | `crimson` | `#DC143C` | | `coral` | `#FF7F50` |
| `salmon` | `#FA8072` | | `turquoise` | `#40E0D0` | | `lavender` | `#E6E6FA` |
| `slate` | `#64748B` | | `navy` | `#34495E` | | `teal` | `#008080` |
| `cyan` | `#00FFFF` | | `magenta` | `#FF00FF` | | `lime` | `#00FF00` |
| `pink` | `#FFC0CB` | | `maroon` | `#800000` | | `olive` | `#808000` |
| `white` | `#FFFFFF` | | `silver` | `#C0C0C0` | | `grey` / `gray` | `#95A5A6` |
| `lightgrey` | `#BCC0C0` | | `darkgrey` | `#979C9F` | | `darkergrey` | `#7F8C8D` |
| `darkaqua` | `#11806A` | | `darkgreen` | `#1F8B4C` | | `darkblue` | `#206694` |
| `darkpurple` | `#71368A` | | `darkgold` | `#C27C0E` | | `darkorange` | `#A84300` |
| `darkred` | `#992D22` | | `darknavy` | `#2C3E50` | | `greyple` | `#99AAB5` |
| `luminousvividpink` | `#E91E63` | | `darkvividpink` | `#AD1457` | | `darkbutnotblack` | `#2C2F33` |
| `notquiteblack` | `#23272A` | | `black` | `#000000` | | `random` | *Random RGB* |

---

## 📚 Full Documentation

- **[Ultimate Beginner's Guide](https://github.com/demondevx/discord-container-kit/blob/main/docs/guide.md)**
- **[Installation & Setup](https://github.com/demondevx/discord-container-kit/blob/main/docs/installation.md)**
- **[Quickstart Guide](https://github.com/demondevx/discord-container-kit/blob/main/docs/quickstart.md)**
- **[Complete Component API Reference](https://github.com/demondevx/discord-container-kit/blob/main/docs/components.md)**
- **[Copy-Paste Bot Examples](https://github.com/demondevx/discord-container-kit/blob/main/docs/examples.md)**
- **[Troubleshooting & Common Errors](https://github.com/demondevx/discord-container-kit/blob/main/docs/troubleshooting.md)**

---

## 📄 License

MIT © [Demondev_](https://github.com/demondevx)
