# Complete Component & API Reference

`discord-container-kit` provides 100% coverage of Discord's **Components V2** and **Modals V2** specification. Every builder exports both its full name (`ContainerBuilder`) and a clean alias (`Container`).

---

## 1. `Container` / `ContainerBuilder` (Type 17)

The root layout wrapper (up to 10 child components).

### Styling & Metadata
- `.accent(color)` / `.setAccentColor(color)` / `.setColor(color)` / `.color(color)` / `.clearAccentColor()` — Accepts 40+ color names (`"blurple"`, `"emerald"`, `"red"`, `"random"`), hex (`"#5865F2"`), RGB tuples (`[88, 101, 242]`), integers (`0x5865F2`), or `null`.
- `.spoiler(true)` / `.setSpoiler(boolean)` — Blurs the entire container behind a spoiler overlay.
- `.id(number)` / `.setId(number)` / `.clearId()` — Optional integer component ID (available on all builders).
- `.components` & `.data` — Publicly readable inspection properties.
- `.spliceComponents(index, deleteCount, ...items)` — Dynamically insert, swap, or delete children without clearing the container.
- `.debug(label?)` — Pretty-prints the serialized JSON to the console without breaking method chaining.

### Fluent Child Shorthands & `discord.js 14.29+` Typed Adders
Every `add*Components(...)` method accepts builders, callback functions `(b) => b...`, raw Discord API JSON objects, or arrays!
- `.text(...blocks)` / `.addTextDisplayComponents(...)` — Appends one or more `TextDisplay` blocks.
- `.lines(...lines)` — Joins multiple lines with `\n` into a **single** `TextDisplay` (saves component slots).
- `.heading(text, level = 2)` — Appends `#`, `##`, or `###` markdown heading.
- `.subtext(text)` / `.footer(text)` — Appends `-# text` muted subtext.
- `.divider(spacing = "small")` / `.space(spacing = "small")` / `.separator(options)` / `.addSeparatorComponents(...)` — Visible dividers and invisible spacers.
- `.section(text, accessory?)` / `.addSectionComponents(...)` — Appends a `Section` with 1-3 text blocks and a `Thumbnail`, `Button`, or `OverflowMenu` accessory.
- `.collapsible(builderOrCallbackOrItems)` / `.addCollapsibleComponents(...)` — Appends a `Collapsible` accordion block (Type 24, up to 10 expandable items).
- `.overflowMenu(menuOrCallback)` — Auto-wraps an `OverflowMenu` (Type 25) inside an `ActionRow`.
- `.buttons(...buttons)` / `.addActionRowComponents(...)` — Auto-wraps `ButtonBuilder`s into `ActionRow`s (auto-chunks into rows of 5 if you pass >5 buttons).
- `.select(menu)` / `.dropdown(menu)` — Auto-wraps any Select Menu in an `ActionRow`.
- `.stringSelect(customId, options, config?)` — Inline `StringSelect` row.
- `.userSelect(customId, config?)` — Inline `UserSelect` row (`defaultUsers` supported).
- `.roleSelect(customId, config?)` — Inline `RoleSelect` row (`defaultRoles` supported).
- `.mentionableSelect(customId, config?)` — Inline `MentionableSelect` row.
- `.channelSelect(customId, config?)` — Inline `ChannelSelect` row (`channelTypes` via `ChannelKind` + `defaultChannels`).
- `.gallery(...items)` / `.mediaGallery(...items)` / `.addMediaGalleryComponents(...)` — Appends a 1-10 item `MediaGallery`.
- `.image(url, options?)` — Appends a single-image banner inside the container.
- `.file(filenameOrUrl, options?)` / `.addFileComponents(...)` — Appends a `File` component (`"report.pdf"` automatically becomes `"attachment://report.pdf"`).
- `.when(condition, fn)` — Runs `fn(container)` only when `condition` is truthy.

### Static Presets & Converters
- `Container.success(title, description?)`
- `Container.error(title, description?)`
- `Container.warning(title, description?)` / `Container.warn(title, description?)`
- `Container.info(title, description?)`
- `Container.fromEmbed(embed)` — Converts a `discord.js` `EmbedBuilder` or raw API embed into a `Container`.

### Output Helpers
- `.toReply({ ephemeral?, silent?, files?, allowedMentions?, withResponse? })`
- `.toUpdate({ silent?, files?, allowedMentions? })`
- `.toMessage({ silent?, files?, allowedMentions? })`
- `.toJSON(validationOverride?)` — Raw Discord API `ContainerPayload` (pass `false` to serialize unfinished drafts without throwing).

---

## 2. Content & Layout Builders

| Builder | Type | Key Methods |
| :--- | :--- | :--- |
| `Section` / `SectionBuilder` | `9` | `.add(...texts)`, `.spliceTextDisplayComponents(...)`, `.thumbnail(url)`, `.button(btn)`, `.overflowMenu(menu)`, `.setThumbnailAccessory()`, `.setButtonAccessory()`, `.setOverflowMenuAccessory()` |
| `TextDisplay` / `TextDisplayBuilder` | `10` | `new TextDisplay("...")`, `TextDisplay.from(...lines)`, `.heading(text, lvl)`, `.subtext(text)` |
| `Thumbnail` / `ThumbnailBuilder` | `11` | `new Thumbnail(url)`, `.url(url)`, `.setMedia({ url })`, `.description(alt)`, `.clearDescription()`, `.spoiler()` |
| `MediaGallery` / `MediaGalleryBuilder` | `12` | `.add(...urlsOrItems)`, `.spliceItems(...)`, `.items` (1-10 items) |
| `File` / `FileBuilder` | `13` | `new File("logs.txt")`, `.filename(name)`, `.setFile({ url })`, `.spoiler()`, `.name`, `.size` |
| `Separator` / `SeparatorBuilder` | `14` | `Separator.small()`, `Separator.large()`, `Separator.space()`, `.divider()`, `.clearSpacing()`, `.hidden()` |
| `Collapsible` / `CollapsibleBuilder` | `24` | `.item(label, body, opts?)`, `.addItems(...)`, `.spliceItems(...)`, `.items` (`CollapsibleItem`: `.label()`, `.description()`, `.clearDescription()`, `.expanded()`, `.spliceComponents()`) |
| `ActionRow` / `ActionRowBuilder` | `1` | `.add(...)`, `.setComponents(...)`, `.spliceComponents(...)`, `.addOverflowMenuComponents(...)`, `.components` |

---

## 3. Interactive Message Builders

### `Button` / `ButtonBuilder` (Type 2)
Static & instance style helpers:
- `Button.primary(customId, label?, emoji?)`
- `Button.secondary(customId, label?, emoji?)`
- `Button.success(customId, label?, emoji?)`
- `Button.danger(customId, label?, emoji?)`
- `Button.link(url, label?, emoji?)`
- `Button.premium(skuId)`
- `.emoji(...)` accepts Unicode (`"🔥"`), static custom (`"<:name:id>"`), animated custom (`"<a:name:id>"`), shorthand (`"a:name:id"`), snowflake ID, or `{ id, name, animated }`.
- `.clearLabel()`, `.clearEmoji()`, `.disabled(true)`

### `OverflowMenu` & `MenuActionItem` (Types 25 & 26)
- `OverflowMenu` / `OverflowMenuBuilder`: `.group(label, fn)`, `.addGroups(...)`, `.spliceGroups(...)`, `.groups`
- `OverflowMenuGroup` / `OverflowMenuGroupBuilder`: `.label(...)`, `.clearLabel()`, `.item(...)`, `.danger(...)`, `.link(...)`, `.addComponents(...)`, `.spliceComponents(...)`
- `MenuActionItem` (`DefaultMenuActionItemBuilder`, `DangerMenuActionItemBuilder`, `LinkMenuActionItemBuilder`): `.default(...)`, `.danger(...)`, `.link(...)`, `.label()`, `.clearLabel()`, `.description()`, `.clearDescription()`, `.emoji()`, `.clearEmoji()`, `.disabled()`

### Select Menus (Types 3, 5, 6, 7, 8)
- `StringSelect(customId)` — `.placeholder(...)`, `.minValues(n)`, `.maxValues(n)`, `.addOptions({ label, value, description?, emoji?, default? })`
- `UserSelect(customId)` — `.defaultUsers(...userIds)`
- `RoleSelect(customId)` — `.defaultRoles(...roleIds)`
- `MentionableSelect(customId)` — `.defaultUsers(...)`, `.defaultRoles(...)`
- `ChannelSelect(customId)` — `.channelTypes(ChannelKind.GuildText, ...)`, `.defaultChannels(...channelIds)`

---

## 4. Modals V2 Builders (Types 18, 4, 19, 21, 22, 23, 28)

- `Modal` / `ModalBuilder` — `new Modal(customId, title)`
  - `.shortInput(customId, label, opts?)`
  - `.paragraphInput(customId, label, opts?)`
  - `.fileUpload(customId, label, { fileTypes?, minValues?, maxValues?, required? })`
  - `.colorPicker(customId, label, { defaultColor?, required?, description? })`
  - `.radioGroup(customId, label, choices, opts?)`
  - `.checkboxGroup(customId, label, choices, opts?)`
  - `.checkbox(customId, label, opts?)`
  - `.label(label, childComponent, description?)` / `.addLabelComponents(...)` / `.spliceComponents(...)`
- Standalone form components: `Label` (`18`), `TextInput` (`4`), `FileUpload` (`19`, with `.setFileTypes()`, `.addFileTypes()`, `.clearFileTypes()`), `RadioGroup` (`21`), `CheckboxGroup` (`22`), `Checkbox` (`23`), `ColorPicker` (`28`, with `.defaultColor()`, `.clearDefaultColor()`, `.required()`).

---

## 5. Utilities & Pagination

- `paginate(interaction, pages, options?)` — Interactive V2 paginator with collector, author lock, jump buttons, and timeout cleanup.
- `new ContainerPaginator(pages, options?)` — Manual/custom collector pagination state machine.
- `createV2Message(components, options?)` — Combines up to 10 top-level V2 components and validates Discord's 40-component and 4,000-character message limits.
- `parseColor(color)` / `parseEmoji(emoji)` — Exposed parsers for custom tooling.
- `configure(options)` / `setDebug(boolean)` / `checkForUpdates()` — Diagnostics & version utilities.
