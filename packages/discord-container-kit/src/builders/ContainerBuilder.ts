import { emitDebug } from "../config/index.js";
import {
  AnyComponentPayload,
  ComponentKind,
  ContainerPayload,
  EmbedLike,
  SpacingSize,
  SpacingSizeType,
  V2MessageOptions,
  V2MessagePayload,
  V2ReplyOptions,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertMaxItems, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { ColorResolvable, parseColor } from "../utilities/color.js";
import { createV2Message } from "../utilities/message.js";
import { convertEmbedToContainer, JSONEncodableEmbed } from "../utilities/embedConverter.js";
import {
  ActionRowBuilder,
  ActionRowChildBuilder,
  AnySelectBuilder,
} from "./ActionRowBuilder.js";
import { SectionBuilder, SectionTextResolvable } from "./SectionBuilder.js";
import { TextDisplayBuilder } from "./TextDisplayBuilder.js";
import {
  MediaGalleryBuilder,
  MediaGalleryItemResolvable,
} from "./MediaGalleryBuilder.js";
import { FileBuilder } from "./FileBuilder.js";
import { SeparatorBuilder } from "./SeparatorBuilder.js";
import { ThumbnailBuilder } from "./ThumbnailBuilder.js";
import { ButtonBuilder } from "./ButtonBuilder.js";
import {
  StringSelectBuilder,
  StringSelectOptionResolvable,
} from "./StringSelectBuilder.js";
import { UserSelectBuilder } from "./UserSelectBuilder.js";
import { RoleSelectBuilder } from "./RoleSelectBuilder.js";
import { MentionableSelectBuilder } from "./MentionableSelectBuilder.js";
import { ChannelSelectBuilder } from "./ChannelSelectBuilder.js";

export type ContainerChildBuilder =
  | ActionRowBuilder
  | SectionBuilder
  | TextDisplayBuilder
  | MediaGalleryBuilder
  | FileBuilder
  | SeparatorBuilder;

export type SectionAccessoryShorthand =
  | ThumbnailBuilder
  | ButtonBuilder
  | string
  | {
      thumbnail?:
        | string
        | ThumbnailBuilder
        | { url: string; description?: string; spoiler?: boolean };
      button?: ButtonBuilder;
    };

export type SeparatorShorthand =
  | SeparatorBuilder
  | "small"
  | "large"
  | { spacing?: "small" | "large" | SpacingSizeType; divider?: boolean };

/**
 * Fluent builder for Discord Components V2 Containers (Type 17).
 * Supports both granular builder composition and ultra-clean chainable shorthands.
 *
 * @example
 * ```ts
 * const card = new Container()
 *   .accent("blurple")
 *   .section(["## Welcome!", "Thanks for joining the server."], user.displayAvatarURL())
 *   .divider()
 *   .buttons(
 *     Button.primary("rules_btn", "Read Rules", "📜"),
 *     Button.link("https://discord.com", "Website")
 *   )
 *   .footer("Powered by discord-container-kit");
 *
 * await interaction.reply(card.toReply({ ephemeral: true }));
 * ```
 */
export class ContainerBuilder extends BaseBuilder<ContainerPayload> {
  private components: ContainerChildBuilder[] = [];

  constructor(data?: Partial<ContainerPayload>) {
    super({ type: ComponentKind.Container, ...data });

    if (data?.components) {
      this.components = data.components.map((c) => {
        switch (c.type) {
          case ComponentKind.ActionRow:
            return new ActionRowBuilder(c);
          case ComponentKind.Section:
            return new SectionBuilder(c);
          case ComponentKind.TextDisplay:
            return new TextDisplayBuilder(c);
          case ComponentKind.MediaGallery:
            return new MediaGalleryBuilder(c);
          case ComponentKind.File:
            return new FileBuilder(c);
          case ComponentKind.Separator:
            return new SeparatorBuilder(c);
          default:
            throw new BuilderError(
              ErrorCode.InvalidNesting,
              "ContainerBuilder",
              `Unsupported component type inside Container.`
            );
        }
      });
    }
  }

  // --- Static Presets & Converters ---

  /** Creates a green Success alert container. */
  public static success(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("green");
    return description
      ? c.lines(`### ✅ ${title}`, description)
      : c.text(`### ✅ ${title}`);
  }

  /** Creates a red Error alert container. */
  public static error(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("red");
    return description
      ? c.lines(`### ❌ ${title}`, description)
      : c.text(`### ❌ ${title}`);
  }

  /** Creates a yellow Warning alert container. */
  public static warning(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("yellow");
    return description
      ? c.lines(`### ⚠️ ${title}`, description)
      : c.text(`### ⚠️ ${title}`);
  }

  /** Alias for `ContainerBuilder.warning(...)`. */
  public static warn(title: string, description?: string): ContainerBuilder {
    return ContainerBuilder.warning(title, description);
  }

  /** Creates a blurple Info alert container. */
  public static info(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("blurple");
    return description
      ? c.lines(`### ℹ️ ${title}`, description)
      : c.text(`### ℹ️ ${title}`);
  }

  /**
   * Converts a legacy `discord.js` `EmbedBuilder` or raw Discord API Embed JSON
   * into a Components V2 `ContainerBuilder`.
   */
  public static fromEmbed(
    embed: EmbedLike | JSONEncodableEmbed
  ): ContainerBuilder {
    return convertEmbedToContainer(embed, () => new ContainerBuilder());
  }

  // --- Styling & Metadata ---

  /**
   * Sets the left-side accent bar color.
   * Accepts color names (`"blurple"`, `"red"`, `"random"`), hex strings (`"#5865F2"`), RGB tuples (`[88, 101, 242]`), integers (`0x5865F2`), or `null` to clear.
   */
  public setAccentColor(color: ColorResolvable | null): this {
    if (color === null) {
      this.data.accent_color = null;
    } else {
      this.data.accent_color = parseColor(color, "ContainerBuilder");
    }
    return this;
  }

  /** Alias for `setAccentColor` */
  public accent(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  /** Alias for `setAccentColor` (familiar to `EmbedBuilder.setColor()` users). */
  public setColor(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  /** Alias for `setAccentColor` */
  public color(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  /** Removes any configured accent color. */
  public clearAccentColor(): this {
    delete this.data.accent_color;
    return this;
  }

  public setSpoiler(spoiler: boolean): this {
    this.data.spoiler = spoiler;
    return this;
  }

  public spoiler(spoiler: boolean = true): this {
    return this.setSpoiler(spoiler);
  }

  // --- Core Child Management ---

  public addComponents(...components: ContainerChildBuilder[]): this {
    this.components.push(...components.map((c) => c.clone()));
    assertMaxItems(
      this.components,
      Limits.Container.MaxChildren,
      "ContainerBuilder",
      "components"
    );
    return this;
  }

  public add(...components: ContainerChildBuilder[]): this {
    return this.addComponents(...components);
  }

  public clearComponents(): this {
    this.components = [];
    return this;
  }

  public clear(): this {
    return this.clearComponents();
  }

  // --- Fluent Shorthands (Every V2 Child Component!) ---

  /**
   * Appends one or more `TextDisplay` blocks directly from strings or `TextDisplayBuilder` instances.
   */
  public text(...blocks: (string | TextDisplayBuilder)[]): this {
    const items = blocks.map((b) =>
      typeof b === "string" ? new TextDisplayBuilder(b) : b
    );
    return this.addComponents(...items);
  }

  /**
   * Joins multiple lines with `\n` into a single `TextDisplay` component (conserves the 10-child Container limit).
   */
  public lines(...lines: string[]): this {
    return this.addComponents(new TextDisplayBuilder(lines.join("\n")));
  }

  /** Appends a Markdown heading (`#`, `##`, or `###`). */
  public heading(text: string, level: 1 | 2 | 3 = 2): this {
    return this.addComponents(new TextDisplayBuilder().heading(text, level));
  }

  /** Appends muted Discord subtext (`-# text`). */
  public subtext(text: string): this {
    return this.addComponents(new TextDisplayBuilder().subtext(text));
  }

  /** Alias for `subtext` — ideal for embed-style footers at the bottom of a Container. */
  public footer(text: string): this {
    return this.subtext(text);
  }

  /**
   * Appends a `Separator` component (`"small"`, `"large"`, `{ spacing, divider }`, or `SeparatorBuilder`).
   */
  public separator(options?: SeparatorShorthand): this {
    if (options instanceof SeparatorBuilder) {
      return this.addComponents(options);
    }
    if (options === undefined || options === "small") {
      return this.addComponents(SeparatorBuilder.small(true));
    }
    if (options === "large") {
      return this.addComponents(SeparatorBuilder.large(true));
    }
    const sep = new SeparatorBuilder();
    if (options.spacing !== undefined) sep.spacing(options.spacing);
    if (options.divider !== undefined) sep.divider(options.divider);
    return this.addComponents(sep);
  }

  /** Appends a visible horizontal divider line (`"small"` by default, or `"large"`). */
  public divider(spacing: "small" | "large" = "small"): this {
    return this.addComponents(
      new SeparatorBuilder({
        spacing: spacing === "large" ? SpacingSize.Large : SpacingSize.Small,
        divider: true,
      })
    );
  }

  /** Appends invisible vertical spacing (`divider: false`). */
  public space(spacing: "small" | "large" = "small"): this {
    return this.addComponents(SeparatorBuilder.space(spacing));
  }

  /**
   * Appends a `Section` component (1-3 text blocks + optional Thumbnail or Button accessory).
   *
   * @example
   * ```ts
   * container
   *   .section("## Profile\nLevel 20", "https://example.com/avatar.png")
   *   .section("Manage Notifications", Button.secondary("notif_toggle", "Toggle"));
   * ```
   */
  public section(
    textOrSection:
      | SectionBuilder
      | string
      | readonly SectionTextResolvable[],
    accessory?: SectionAccessoryShorthand
  ): this {
    if (textOrSection instanceof SectionBuilder) {
      return this.addComponents(textOrSection);
    }

    const sec = new SectionBuilder();
    if (typeof textOrSection === "string") {
      sec.addTextDisplays(textOrSection);
    } else {
      sec.addTextDisplays(...textOrSection);
    }

    if (accessory !== undefined) {
      if (
        accessory instanceof ThumbnailBuilder ||
        accessory instanceof ButtonBuilder ||
        typeof accessory === "string"
      ) {
        sec.setAccessory(accessory);
      } else if (accessory.button) {
        sec.setAccessory(accessory.button);
      } else if (accessory.thumbnail) {
        if (
          typeof accessory.thumbnail === "string" ||
          accessory.thumbnail instanceof ThumbnailBuilder
        ) {
          sec.setAccessory(accessory.thumbnail);
        } else {
          sec.thumbnail(accessory.thumbnail.url, {
            description: accessory.thumbnail.description,
            spoiler: accessory.thumbnail.spoiler,
          });
        }
      }
    }

    return this.addComponents(sec);
  }

  /** Wraps interactive items in an `ActionRowBuilder` and adds the row to the Container. */
  public actionRow(...items: ActionRowChildBuilder[]): this {
    return this.addComponents(new ActionRowBuilder().addComponents(...items));
  }

  /** Alias for `actionRow` */
  public row(...items: ActionRowChildBuilder[]): this {
    return this.actionRow(...items);
  }

  /**
   * Adds `ButtonBuilder`s wrapped automatically inside `ActionRow`s (up to 5 buttons per row).
   */
  public buttons(...buttons: ButtonBuilder[]): this {
    if (buttons.length === 0) {
      throw new BuilderError(
        ErrorCode.MissingRequired,
        "ContainerBuilder",
        "buttons() requires at least 1 ButtonBuilder."
      );
    }
    for (let i = 0; i < buttons.length; i += Limits.ActionRow.MaxButtons) {
      const chunk = buttons.slice(i, i + Limits.ActionRow.MaxButtons);
      this.addComponents(new ActionRowBuilder().addComponents(...chunk));
    }
    return this;
  }

  /**
   * Wraps any Select / Dropdown menu (`StringSelect`, `UserSelect`, `RoleSelect`, `MentionableSelect`, `ChannelSelect`)
   * in an `ActionRow` and adds it to the Container.
   */
  public select(menu: AnySelectBuilder): this {
    return this.addComponents(new ActionRowBuilder().addComponents(menu));
  }

  /** Alias for `select` */
  public dropdown(menu: AnySelectBuilder): this {
    return this.select(menu);
  }

  /** Inline shorthand to build & add a `StringSelect` dropdown row. */
  public stringSelect(
    customId: string,
    options: readonly StringSelectOptionResolvable[],
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
    }
  ): this {
    const menu = new StringSelectBuilder(customId).addOptions(...options);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    return this.select(menu);
  }

  /** Inline shorthand to build & add a `UserSelect` dropdown row. */
  public userSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultUsers?: readonly string[];
    }
  ): this {
    const menu = new UserSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultUsers?.length) menu.defaultUsers(...config.defaultUsers);
    return this.select(menu);
  }

  /** Inline shorthand to build & add a `RoleSelect` dropdown row. */
  public roleSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultRoles?: readonly string[];
    }
  ): this {
    const menu = new RoleSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultRoles?.length) menu.defaultRoles(...config.defaultRoles);
    return this.select(menu);
  }

  /** Inline shorthand to build & add a `MentionableSelect` dropdown row. */
  public mentionableSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultUsers?: readonly string[];
      defaultRoles?: readonly string[];
    }
  ): this {
    const menu = new MentionableSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultUsers?.length) menu.defaultUsers(...config.defaultUsers);
    if (config?.defaultRoles?.length) menu.defaultRoles(...config.defaultRoles);
    return this.select(menu);
  }

  /** Inline shorthand to build & add a `ChannelSelect` dropdown row. */
  public channelSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      channelTypes?: readonly number[];
      defaultChannels?: readonly string[];
    }
  ): this {
    const menu = new ChannelSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.channelTypes?.length) menu.channelTypes(...config.channelTypes);
    if (config?.defaultChannels?.length) {
      menu.defaultChannels(...config.defaultChannels);
    }
    return this.select(menu);
  }

  /** Appends a `MediaGallery` component containing 1-10 images or videos. */
  public gallery(
    ...items: (MediaGalleryBuilder | MediaGalleryItemResolvable)[]
  ): this {
    if (items.length === 1 && items[0] instanceof MediaGalleryBuilder) {
      return this.addComponents(items[0]);
    }
    return this.addComponents(
      new MediaGalleryBuilder().addItems(
        ...(items as MediaGalleryItemResolvable[])
      )
    );
  }

  /** Alias for `gallery` */
  public mediaGallery(
    ...items: (MediaGalleryBuilder | MediaGalleryItemResolvable)[]
  ): this {
    return this.gallery(...items);
  }

  /** Appends a single-image `MediaGallery` banner (equivalent to `EmbedBuilder.setImage()`). */
  public image(
    url: string,
    options?: { description?: string; spoiler?: boolean }
  ): this {
    return this.gallery({
      url,
      description: options?.description,
      spoiler: options?.spoiler,
    });
  }

  /** Appends an attached `File` component (`"report.pdf"` automatically becomes `"attachment://report.pdf"`). */
  public file(
    urlOrBuilder: string | FileBuilder,
    options?: { spoiler?: boolean }
  ): this {
    if (urlOrBuilder instanceof FileBuilder) {
      const cloned = urlOrBuilder.clone();
      if (options?.spoiler !== undefined) cloned.spoiler(options.spoiler);
      return this.addComponents(cloned);
    }
    const fb = new FileBuilder(urlOrBuilder);
    if (options?.spoiler !== undefined) fb.spoiler(options.spoiler);
    return this.addComponents(fb);
  }

  /**
   * Conditionally mutates the Container inside a fluent chain without `if` statements.
   *
   * @example
   * ```ts
   * new Container()
   *   .text("## Dashboard")
   *   .when(isAdmin, (c) => c.buttons(Button.danger("nuke", "Admin Reset")));
   * ```
   */
  public when(
    condition: boolean,
    callback: (container: this) => unknown
  ): this {
    if (condition) {
      callback(this);
    }
    return this;
  }

  // --- Discord.js Direct Payload Helpers ---

  /**
   * Builds a ready-to-send interaction reply object (`{ flags: 32768, components: [...] }`).
   * Pass `{ ephemeral: true }` for hidden replies (`flags: 32832`).
   * Works directly with `interaction.reply(...)` and `interaction.followUp(...)`.
   */
  public toReply(options?: V2ReplyOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  /**
   * Builds a ready-to-send message update object (`{ flags: 32768, components: [...] }`).
   * Works directly with `interaction.update(...)` and `interaction.editReply(...)`.
   */
  public toUpdate(options?: V2MessageOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  /**
   * Builds a ready-to-send channel/DM/webhook message object (`{ flags: 32768, components: [...] }`).
   * Works directly with `channel.send(...)`, `user.send(...)`, and `webhook.send(...)`.
   */
  public toMessage(options?: V2MessageOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  // --- Cloning & Serialization ---

  public clone(): this {
    const cloned = new ContainerBuilder(deepClone(this.data));
    cloned.components = this.components.map((c) => c.clone());
    return cloned as this;
  }

  public toJSON(): Readonly<ContainerPayload> {
    assertRequired(
      this.components.length > 0 ? true : undefined,
      "ContainerBuilder",
      "components"
    );
    assertMaxItems(
      this.components,
      Limits.Container.MaxChildren,
      "ContainerBuilder",
      "components"
    );

    const payload: ContainerPayload = {
      type: ComponentKind.Container,
      components: this.components.map((c) => c.toJSON() as AnyComponentPayload),
      ...(this.data.accent_color !== undefined && {
        accent_color: this.data.accent_color,
      }),
      ...(this.data.spoiler !== undefined && { spoiler: this.data.spoiler }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };

    for (const c of payload.components) {
      if (c.type === ComponentKind.Section) {
        if (!Array.isArray(c.components)) {
          throw new BuilderError(
            ErrorCode.InvalidConfiguration,
            "ContainerBuilder",
            "Invalid Section: missing components array."
          );
        }
        if (
          c.accessory &&
          c.accessory.type === ComponentKind.Thumbnail &&
          !c.accessory.media?.url
        ) {
          throw new BuilderError(
            ErrorCode.InvalidConfiguration,
            "ContainerBuilder",
            "Invalid Section accessory: missing media.url."
          );
        }
      }
    }

    emitDebug(
      "ContainerBuilder",
      `Serialized container (${payload.components.length} child component(s), accent=${payload.accent_color ?? "none"})`
    );

    return payload;
  }
}
