# The Ultimate Beginner's Guide to `discord-container-kit`

Welcome! Whether you are brand new to Discord bot development or migrating a huge bot from legacy Embeds to **Discord Components V2**, this guide walks you step-by-step through everything `discord-container-kit` can do.

---

## 1. How Discord Components V2 Works (In Plain English)

In older Discord bots, messages were split into `content` (text), `embeds` (colored boxes), and `components` (buttons/menus stuck at the bottom).

**Components V2** replaces all of that with a single, flexible **Container** layout system where text, images, thumbnails, dividers, files, buttons, and dropdowns can be stacked in **any order** inside a sleek card!

### The One Rule of Components V2
Discord requires the `IsComponentsV2` flag (`32768`) on every V2 message, and forbids legacy `content` or `embeds` in that same payload.

With `discord-container-kit`, **you don't have to memorize bitfield math** — just call `.toReply()`, `.toUpdate()`, or `.toMessage()` on your `Container`:

```ts
import { Container, Button } from "discord-container-kit";

const card = new Container()
  .accent("blurple")
  .heading("Welcome to Components V2!")
  .text("No manual flags or nested JSON needed.")
  .divider()
  .buttons(Button.primary("hello_btn", "Say Hi", "👋"));

// Slash command reply (pass { ephemeral: true } for hidden replies!)
await interaction.reply(card.toReply({ ephemeral: true }));

// Button / Dropdown click update
await interaction.update(card.toUpdate());

// Regular channel or DM message
await channel.send(card.toMessage());
```

*(Using an older `discord.js <= 14.18`? See [quickstart.md](./quickstart.md) for the raw `client.rest.post` snippet.)*

---

## 2. Building Your First Complete Command (`/setup`)

Let's build a server setup panel with a header, thumbnail, channel picker dropdown, and action buttons:

```ts
import { Container, Button, ChannelKind } from "discord-container-kit";

export async function handleSetupCommand(interaction) {
  const panel = new Container()
    .setColor("emerald")
    .section(
      ["## ⚙️ Server Setup", "Pick where moderation logs should be sent:"],
      interaction.guild.iconURL() ?? interaction.client.user.displayAvatarURL()
    )
    .divider()
    .channelSelect("setup_log_channel", {
      placeholder: "Click to choose a text channel...",
      channelTypes: [ChannelKind.GuildText],
    })
    .buttons(
      Button.success("setup_finish", "Save Configuration", "✅"),
      Button.secondary("setup_cancel", "Cancel")
    )
    .footer("Tip: You can change this anytime with /setup");

  await interaction.reply(panel.toReply({ ephemeral: true }));
}
```

---

## 3. Every Component Inside a Container

A `Container` can hold up to **10 direct child components**. Here is every single one and the fastest way to add it:

### Text, Headings & Footers (`TextDisplay` — Type 10)
```ts
card
  .heading("Main Title", 1)                     // # Main Title
  .text("Supports **bold**, *italics*, [links](https://discord.com), and <@123>!")
  .lines("Line 1", "Line 2", "Line 3")          // Joins into ONE TextDisplay (saves slots!)
  .footer("Muted subtext at the bottom");       // -# Muted subtext at the bottom
```

### Dividers & Vertical Spacing (`Separator` — Type 14)
```ts
card
  .divider("small") // Visible horizontal line with small padding
  .divider("large") // Visible horizontal line with large padding
  .space("small");  // Invisible whitespace (no line)
```

### Sections with Thumbnails or Buttons (`Section` — Type 9)
```ts
card
  // Right-side Thumbnail image
  .section(["###Demon", "**Rank:** #1"], "https://cdn.discordapp.com/embed/avatars/0.png")
  // Right-side Button accessory
  .section("**DM Notifications**\nReceive alerts via DM", Button.secondary("toggle_dm", "Toggle"));
```

### Buttons & Custom Emojis (`Button` + `ActionRow` — Types 2 & 1)
```ts
card.buttons(
  Button.primary("id_1", "Primary", "🔥"),
  Button.secondary("id_2", "Custom Emoji", "<:verified:123456789012345678>"),
  Button.success("id_3", "Animated Emoji", "<a:party:123456789012345678>"),
  Button.danger("id_4", "Delete", "🗑️"),
  Button.link("https://npmjs.com/package/discord-container-kit", "NPM")
);
```

### All 5 Dropdown / Select Menus (Types 3, 5, 6, 7, 8)
```ts
card
  .stringSelect("pick_color", [
    { label: "Blurple", value: "blurple", emoji: "💜", default: true },
    { label: "Emerald", value: "emerald", emoji: "💚" },
  ], { placeholder: "Pick a theme..." })
  .userSelect("pick_user", { placeholder: "Select a member..." })
  .roleSelect("pick_role", { placeholder: "Select a role..." })
  .mentionableSelect("pick_any", { placeholder: "Select user or role..." })
  .channelSelect("pick_ch", { channelTypes: [ChannelKind.GuildText] });
```

### Image Galleries & Banners (`MediaGallery` — Type 12)
```ts
card
  .image("https://example.com/banner.png", { description: "Event Banner" })
  .gallery(
    "https://example.com/photo1.png",
    { url: "https://example.com/spoiler.png", spoiler: true }
  );
```

### Attached Files (`File` — Type 13)
```ts
card.file("transcript.txt"); // Automatically resolves to "attachment://transcript.txt"
```

### Expandable Accordion Boxes (`Collapsible` — Type 24)
```ts
card.collapsible((c) =>
  c
    .item("Server Rules", "1. Be respectful.\n2. No spam.", { expanded: true })
    .item("How to Level Up", "Chat in any text channel to earn XP.")
);
```

### Compact Three-Dot Action Menus (`OverflowMenu` — Types 25 & 26)
```ts
import { OverflowMenu } from "discord-container-kit";

const actions = new OverflowMenu().group("Manage", (g) =>
  g
    .item("edit_item", "Edit", { emoji: "✏️" })
    .danger("delete_item", "Delete", { emoji: "🗑️" })
    .link("https://discord.com", "Help Docs")
);

// Attach to the right side of a Section OR add as its own row:
card.section("**Profile Card**", actions);
card.overflowMenu(actions);
```

---

## 4. Power Tools: Presets, Embed Migration, Pagination & Modals V2

### One-Liner Alert Presets
```ts
Container.success("Success!", "Operation completed.");
Container.error("Error!", "Something went wrong.");
Container.warn("Warning!", "Are you sure?");
Container.info("Info", "Here is a helpful tip.");
```

### Convert Legacy `EmbedBuilder` -> `Container`
```ts
const v2Container = Container.fromEmbed(myOldEmbed);
await interaction.reply(v2Container.toReply());
```

### Multi-Page Pagination
```ts
import { paginate } from "discord-container-kit";

await paginate(interaction, [page1Container, page2Container, page3Container], {
  showJumpButtons: true,
  ephemeral: true,
});
```

### Modals V2 (File Type Filters, Color Picker, Radio Groups & Checkboxes!)
```ts
import { Modal } from "discord-container-kit";

const modal = new Modal("apply_form", "Staff Application")
  .shortInput("name", "Preferred Name")
  .fileUpload("portfolio", "Screenshots / Proof", {
    maxValues: 2,
    required: false,
    fileTypes: ["image", ".pdf"],
  })
  .colorPicker("theme", "Profile Accent Color", { defaultColor: "blurple" })
  .radioGroup("availability", "Weekly Availability", [
    { label: "5-10 hours", value: "part_time" },
    { label: "10+ hours", value: "full_time", default: true },
  ])
  .checkbox("accept_rules", "I agree to the staff code of conduct", { default: true });

await interaction.showModal(modal.toJSON());
```

---

## 5. Controlling Debug Logs & Update Checks

`discord-container-kit` never spams your console by default. When debugging or customizing startup checks:

```ts
import { configure, setDebug } from "discord-container-kit";

configure({
  debug: false,       // Set true to log every serialized builder
  checkUpdates: true, // Set false to silence npm version update notices
});

// Or inspect a single container mid-chain:
card.debug("SetupPanel");
```
