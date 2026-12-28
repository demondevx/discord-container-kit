import {
  ComponentKind,
  ButtonVariant,
  ButtonVariantType,
  ButtonPayload,
  EmojiResolvable,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, assertUrl, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { parseEmoji } from "../utilities/emoji.js";

/**
 * Builder for Button components (Type 2).
 * Supports both static factory shortcuts (`Button.primary(...)`) and fluent chaining (`new Button().primary(...)`).
 */
export class ButtonBuilder extends BaseBuilder<ButtonPayload> {
  constructor(data?: Partial<ButtonPayload>) {
    super({ type: ComponentKind.Button, ...data });
  }

  // --- Static Convenience Factories ---

  public static primary(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): ButtonBuilder {
    const btn = new ButtonBuilder().primary(customId, label);
    if (emoji !== undefined) btn.emoji(emoji);
    return btn;
  }

  public static secondary(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): ButtonBuilder {
    const btn = new ButtonBuilder().secondary(customId, label);
    if (emoji !== undefined) btn.emoji(emoji);
    return btn;
  }

  public static success(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): ButtonBuilder {
    const btn = new ButtonBuilder().success(customId, label);
    if (emoji !== undefined) btn.emoji(emoji);
    return btn;
  }

  public static danger(
    customId: string,
    label?: string,
    emoji?: EmojiResolvable
  ): ButtonBuilder {
    const btn = new ButtonBuilder().danger(customId, label);
    if (emoji !== undefined) btn.emoji(emoji);
    return btn;
  }

  public static link(
    url: string,
    label?: string,
    emoji?: EmojiResolvable
  ): ButtonBuilder {
    const btn = new ButtonBuilder().link(url, label);
    if (emoji !== undefined) btn.emoji(emoji);
    return btn;
  }

  public static premium(skuId: string): ButtonBuilder {
    return new ButtonBuilder().premium(skuId);
  }

  // --- Fluent Setters & Clearers ---

  public setStyle(style: ButtonVariantType): this {
    this.data.style = style;
    return this;
  }

  public style(style: ButtonVariantType): this {
    return this.setStyle(style);
  }

  public setLabel(label: string): this {
    assertStringLength(label, Limits.Button.MaxLabelLength, "ButtonBuilder", "label");
    this.data.label = label;
    return this;
  }

  public label(label: string): this {
    return this.setLabel(label);
  }

  /** Removes the button's text label. */
  public clearLabel(): this {
    delete this.data.label;
    return this;
  }

  /**
   * Sets the button emoji. Accepts Unicode (`"🔥"`), Discord custom emoji strings (`"<:name:id>"`, `"<a:name:id>"`), or `{ id, name, animated }`.
   */
  public setEmoji(emoji: EmojiResolvable): this {
    this.data.emoji = parseEmoji(emoji, "ButtonBuilder");
    return this;
  }

  /** Alias for `setEmoji` */
  public emoji(emoji: EmojiResolvable): this {
    return this.setEmoji(emoji);
  }

  /** Removes the button's emoji. */
  public clearEmoji(): this {
    delete this.data.emoji;
    return this;
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "ButtonBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public setUrl(url: string): this {
    assertStringLength(url, Limits.Button.MaxUrlLength, "ButtonBuilder", "url");
    assertUrl(url, "ButtonBuilder", "url");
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

  public setSkuId(skuId: string): this {
    this.data.sku_id = skuId;
    return this;
  }

  public setSKUId(skuId: string): this {
    return this.setSkuId(skuId);
  }

  public skuId(skuId: string): this {
    return this.setSkuId(skuId);
  }

  public setDisabled(disabled: boolean = true): this {
    this.data.disabled = disabled;
    return this;
  }

  public disabled(disabled: boolean = true): this {
    return this.setDisabled(disabled);
  }

  // --- Instance Convenience Style Helpers ---

  public primary(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(ButtonVariant.Primary);
    this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public secondary(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(ButtonVariant.Secondary);
    this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public success(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(ButtonVariant.Success);
    this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public danger(customId: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(ButtonVariant.Danger);
    this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public link(url: string, label?: string, emoji?: EmojiResolvable): this {
    this.setStyle(ButtonVariant.Link);
    this.setUrl(url);
    if (label !== undefined) this.setLabel(label);
    if (emoji !== undefined) this.setEmoji(emoji);
    return this;
  }

  public premium(skuId: string): this {
    this.setStyle(ButtonVariant.Premium);
    this.setSkuId(skuId);
    return this;
  }

  public clone(): this {
    return new ButtonBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ButtonPayload> {
    if (validationOverride) {
      assertRequired(this.data.style, "ButtonBuilder", "style");

      switch (this.data.style) {
        case ButtonVariant.Link:
          assertRequired(this.data.url, "ButtonBuilder", "url (required for Link buttons)");
          if (this.data.label === undefined && this.data.emoji === undefined) {
            throw new BuilderError(
              ErrorCode.MissingRequired,
              "ButtonBuilder",
              "Link buttons must have at least a label or an emoji."
            );
          }
          if (this.data.custom_id !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Link buttons cannot have a custom_id."
            );
          }
          if (this.data.sku_id !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Link buttons cannot have a sku_id."
            );
          }
          break;

        case ButtonVariant.Premium:
          assertRequired(this.data.sku_id, "ButtonBuilder", "sku_id (required for Premium buttons)");
          if (this.data.custom_id !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Premium buttons cannot have a custom_id."
            );
          }
          if (this.data.url !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Premium buttons cannot have a url."
            );
          }
          if (this.data.label !== undefined || this.data.emoji !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Premium buttons cannot have a label or emoji."
            );
          }
          break;

        default:
          assertRequired(
            this.data.custom_id,
            "ButtonBuilder",
            "custom_id (required for non-link, non-premium buttons)"
          );
          if (this.data.url !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Only Link buttons can have a url."
            );
          }
          if (this.data.sku_id !== undefined) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ButtonBuilder",
              "Only Premium buttons can have a sku_id."
            );
          }
          break;
      }
    }

    return {
      type: ComponentKind.Button,
      style: this.data.style as ButtonVariantType,
      ...(this.data.label !== undefined && { label: this.data.label }),
      ...(this.data.emoji !== undefined && { emoji: this.data.emoji }),
      ...(this.data.custom_id !== undefined && { custom_id: this.data.custom_id }),
      ...(this.data.url !== undefined && { url: this.data.url }),
      ...(this.data.sku_id !== undefined && { sku_id: this.data.sku_id }),
      ...(this.data.disabled !== undefined && { disabled: this.data.disabled }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
