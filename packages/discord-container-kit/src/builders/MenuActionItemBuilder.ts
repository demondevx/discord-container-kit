import {
  ComponentKind,
  EmojiResolvable,
  MenuActionItemPayload,
  MenuActionItemVariant,
  MenuActionItemVariantType,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import {
  assertRequired,
  assertStringLength,
  assertUrl,
  Limits,
} from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { parseEmoji } from "../utilities/emoji.js";

/**
 * Builder for individual action items inside an `OverflowMenuGroup` (Type 26).
 * Supports `Default` (1), `Danger` (2), and `Link` (3) styles.
 *
 * @example
 * ```ts
 * MenuActionItem.default("edit_post", "Edit Post", "✏️")
 * MenuActionItem.danger("delete_post", "Delete Post", "🗑️")
 * MenuActionItem.link("https://discord.com", "Open Docs", "📖")
 * ```
 */
export class MenuActionItemBuilder extends BaseBuilder<MenuActionItemPayload> {
  constructor(data?: Partial<MenuActionItemPayload>) {
    super({ type: ComponentKind.MenuActionItem, ...data });
  }

  // --- Static Convenience Factories ---

  public static default(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): DefaultMenuActionItemBuilder {
    const item = new DefaultMenuActionItemBuilder().setCustomId(customId);
    if (label !== undefined) item.setLabel(label);
    if (emoji !== undefined) item.setEmoji(emoji);
    return item;
  }

  public static danger(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): DangerMenuActionItemBuilder {
    const item = new DangerMenuActionItemBuilder().setCustomId(customId);
    if (label !== undefined) item.setLabel(label);
    if (emoji !== undefined) item.setEmoji(emoji);
    return item;
  }

  public static link(
    url: string,
    label?: string,
    emoji?: EmojiResolvable
  ): LinkMenuActionItemBuilder {
    const item = new LinkMenuActionItemBuilder().setUrl(url);
    if (label !== undefined) item.setLabel(label);
    if (emoji !== undefined) item.setEmoji(emoji);
    return item;
  }

  // --- Fluent Setters & Clearers ---

  public setStyle(style: MenuActionItemVariantType): this {
    this.data.style = style;
    return this;
  }

  public style(style: MenuActionItemVariantType): this {
    return this.setStyle(style);
  }

  public setLabel(label: string): this {
    assertStringLength(
      label,
      Limits.OverflowMenu.MaxItemLabelLength,
      this.constructor.name,
      "label"
    );
    this.data.label = label;
    return this;
  }

  public label(label: string): this {
    return this.setLabel(label);
  }

  public clearLabel(): this {
    delete this.data.label;
    return this;
  }

  public setDescription(description: string): this {
    assertStringLength(
      description,
      Limits.OverflowMenu.MaxItemDescriptionLength,
      this.constructor.name,
      "description"
    );
    this.data.description = description;
    return this;
  }

  public description(description: string): this {
    return this.setDescription(description);
  }

  public clearDescription(): this {
    delete this.data.description;
    return this;
  }

  public setEmoji(emoji: EmojiResolvable): this {
    this.data.emoji = parseEmoji(emoji, this.constructor.name);
    return this;
  }

  public emoji(emoji: EmojiResolvable): this {
    return this.setEmoji(emoji);
  }

  public clearEmoji(): this {
    delete this.data.emoji;
    return this;
  }

  public setCustomId(customId: string): this {
    assertStringLength(
      customId,
      Limits.Common.MaxCustomIdLength,
      this.constructor.name,
      "custom_id"
    );
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public setUrl(url: string): this {
    assertStringLength(url, Limits.Button.MaxUrlLength, this.constructor.name, "url");
    assertUrl(url, this.constructor.name, "url");
    this.data.url = url;
    return this;
  }

  /** Alias matching discord.js `.setURL(...)`. */
  public setURL(url: string): this {
    return this.setUrl(url);
  }

  public url(url: string): this {
    return this.setUrl(url);
  }

  public setDisabled(disabled: boolean = true): this {
    this.data.disabled = disabled;
    return this;
  }

  public disabled(disabled: boolean = true): this {
    return this.setDisabled(disabled);
  }

  public default(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(MenuActionItemVariant.Default).setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public danger(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(MenuActionItemVariant.Danger).setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public link(url: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(MenuActionItemVariant.Link).setUrl(url);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public clone(): this {
    return new MenuActionItemBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<MenuActionItemPayload> {
    if (validationOverride) {
      assertRequired(this.data.style, this.constructor.name, "style");

      if (this.data.label === undefined && this.data.emoji === undefined) {
        throw new BuilderError(
          ErrorCode.MissingRequired,
          this.constructor.name,
          "MenuActionItem must have at least a label or an emoji."
        );
      }

      if (this.data.style === MenuActionItemVariant.Link) {
        assertRequired(this.data.url, this.constructor.name, "url (required for Link action items)");
        if (this.data.custom_id !== undefined) {
          throw new BuilderError(
            ErrorCode.InvalidConfiguration,
            this.constructor.name,
            "Link menu action items cannot have a custom_id."
          );
        }
      } else {
        assertRequired(
          this.data.custom_id,
          this.constructor.name,
          "custom_id (required for Default/Danger action items)"
        );
        if (this.data.url !== undefined) {
          throw new BuilderError(
            ErrorCode.InvalidConfiguration,
            this.constructor.name,
            "Only Link menu action items can have a url."
          );
        }
      }
    }

    return {
      type: ComponentKind.MenuActionItem,
      style: this.data.style as MenuActionItemVariantType,
      ...(this.data.label !== undefined && { label: this.data.label }),
      ...(this.data.description !== undefined && { description: this.data.description }),
      ...(this.data.emoji !== undefined && { emoji: this.data.emoji }),
      ...(this.data.custom_id !== undefined && { custom_id: this.data.custom_id }),
      ...(this.data.url !== undefined && { url: this.data.url }),
      ...(this.data.disabled !== undefined && { disabled: this.data.disabled }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}

/** Standard clickable OverflowMenu action item (`MenuActionItemVariant.Default`). */
export class DefaultMenuActionItemBuilder extends MenuActionItemBuilder {
  constructor(data?: Partial<MenuActionItemPayload>) {
    super({ ...data, style: MenuActionItemVariant.Default });
  }

  public override clone(): this {
    return new DefaultMenuActionItemBuilder(deepClone(this.data)) as this;
  }
}

/** Destructive / red OverflowMenu action item (`MenuActionItemVariant.Danger`). */
export class DangerMenuActionItemBuilder extends MenuActionItemBuilder {
  constructor(data?: Partial<MenuActionItemPayload>) {
    super({ ...data, style: MenuActionItemVariant.Danger });
  }

  public override clone(): this {
    return new DangerMenuActionItemBuilder(deepClone(this.data)) as this;
  }
}

/** External URL OverflowMenu action item (`MenuActionItemVariant.Link`). */
export class LinkMenuActionItemBuilder extends MenuActionItemBuilder {
  constructor(data?: Partial<MenuActionItemPayload>) {
    super({ ...data, style: MenuActionItemVariant.Link });
  }

  public override clone(): this {
    return new LinkMenuActionItemBuilder(deepClone(this.data)) as this;
  }
}
