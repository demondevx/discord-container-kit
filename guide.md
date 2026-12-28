# The Ultimate Beginner's Guide to `discord-container-kit`

> Full documentation lives in [`docs/guide.md`](./docs/guide.md). Below is the complete guide synced for convenience!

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

---

## 2. Every Component Inside a Container

A `Container` can hold up to **10 direct child components**:
- **Text & Headings:** `.heading(text, level)`, `.text(markdown)`, `.lines(...lines)`, `.footer(subtext)`
- **Separators:** `.divider("small" | "large")`, `.space("small" | "large")`
- **Sections:** `.section(textOrLines, thumbnailUrlOrButtonOrOverflowMenu)`
- **Collapsibles & Overflow Menus:** `.collapsible((c) => c.item(...))`, `.overflowMenu(menu)`
- **Buttons:** `.buttons(Button.primary(...), Button.link(...))` (supports `"🔥"` & `"<a:emoji:id>"`)
- **All 5 Select Menus:** `.stringSelect(...)`, `.userSelect(...)`, `.roleSelect(...)`, `.mentionableSelect(...)`, `.channelSelect(...)`
- **Media & Files:** `.image(url)`, `.gallery(...items)`, `.file("report.pdf")`
- **Editing In Place:** `.spliceComponents(...)`, `.components`, `.clearId()`, `.toJSON(false)`
- **Presets & Tools:** `Container.success(...)`, `Container.error(...)`, `Container.warn(...)`, `Container.info(...)`, `Container.fromEmbed(embed)`, `paginate(interaction, pages)`, and `Modal` (with `fileTypes` & `ColorPicker`!).

See [`docs/guide.md`](./docs/guide.md) and [`docs/components.md`](./docs/components.md) for the complete reference!
