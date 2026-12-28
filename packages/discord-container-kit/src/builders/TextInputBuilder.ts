import {
  ComponentKind,
  TextInputMode,
  TextInputModeType,
  TextInputPayload,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, assertRange, Limits } from "../validation/index.js";

/**
 * Builder for Text Input components (Type 4).
 * Valid inside Modals (either wrapped in a V2 `LabelBuilder` or a legacy `ActionRowBuilder`).
 */
export class TextInputBuilder extends BaseBuilder<TextInputPayload> {
  constructor(data?: Partial<TextInputPayload>) {
    super({ type: ComponentKind.TextInput, ...data });
  }

  /** Creates a single-line Short text input (`TextInputMode.Short`). */
  public static short(customId: string, label?: string): TextInputBuilder {
    const input = new TextInputBuilder().short(customId);
    if (label !== undefined) input.label(label);
    return input;
  }

  /** Creates a multi-line Paragraph text input (`TextInputMode.Paragraph`). */
  public static paragraph(customId: string, label?: string): TextInputBuilder {
    const input = new TextInputBuilder().paragraph(customId);
    if (label !== undefined) input.label(label);
    return input;
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "TextInputBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  /**
   * Sets the label text (used in legacy `ActionRow` modals; omit when wrapping in `LabelBuilder`).
   */
  public setLabel(label: string): this {
    assertStringLength(label, Limits.TextInput.MaxLabelLength, "TextInputBuilder", "label");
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

  public setStyle(style: TextInputModeType): this {
    this.data.style = style;
    return this;
  }

  public style(style: TextInputModeType): this {
    return this.setStyle(style);
  }

  /** Configures this input as Short (single-line). */
  public short(customId?: string, label?: string): this {
    this.setStyle(TextInputMode.Short);
    if (customId !== undefined) this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    return this;
  }

  /** Configures this input as Paragraph (multi-line). */
  public paragraph(customId?: string, label?: string): this {
    this.setStyle(TextInputMode.Paragraph);
    if (customId !== undefined) this.setCustomId(customId);
    if (label !== undefined) this.setLabel(label);
    return this;
  }

  public setPlaceholder(placeholder: string): this {
    assertStringLength(
      placeholder,
      Limits.TextInput.MaxPlaceholderLength,
      "TextInputBuilder",
      "placeholder"
    );
    this.data.placeholder = placeholder;
    return this;
  }

  public placeholder(placeholder: string): this {
    return this.setPlaceholder(placeholder);
  }

  public setMinLength(minLength: number): this {
    assertRange(minLength, 0, Limits.TextInput.MaxContentLength, "TextInputBuilder", "min_length");
    this.data.min_length = minLength;
    return this;
  }

  public minLength(minLength: number): this {
    return this.setMinLength(minLength);
  }

  public setMaxLength(maxLength: number): this {
    assertRange(maxLength, 1, Limits.TextInput.MaxContentLength, "TextInputBuilder", "max_length");
    this.data.max_length = maxLength;
    return this;
  }

  public maxLength(maxLength: number): this {
    return this.setMaxLength(maxLength);
  }

  public setRequired(required: boolean): this {
    this.data.required = required;
    return this;
  }

  public required(required: boolean = true): this {
    return this.setRequired(required);
  }

  public setValue(value: string): this {
    assertStringLength(value, Limits.TextInput.MaxContentLength, "TextInputBuilder", "value");
    this.data.value = value;
    return this;
  }

  public value(value: string): this {
    return this.setValue(value);
  }

  public clone(): this {
    return new TextInputBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<TextInputPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "TextInputBuilder", "custom_id");
      assertRequired(this.data.style, "TextInputBuilder", "style");
    }

    return {
      type: ComponentKind.TextInput,
      custom_id: this.data.custom_id as string,
      style: this.data.style as TextInputModeType,
      ...(this.data.label !== undefined && { label: this.data.label }),
      ...(this.data.placeholder !== undefined && { placeholder: this.data.placeholder }),
      ...(this.data.min_length !== undefined && { min_length: this.data.min_length }),
      ...(this.data.max_length !== undefined && { max_length: this.data.max_length }),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this.data.value !== undefined && { value: this.data.value }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
