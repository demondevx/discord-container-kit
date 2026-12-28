import { ColorPickerPayload, ComponentKind } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, Limits } from "../validation/index.js";
import { ColorResolvable, parseColor } from "../utilities/color.js";

/**
 * Builder for Modal V2 Color Picker components (Type 28 — discord.js 14.29.0 preview).
 * Must be placed inside a `LabelBuilder` within a Modal.
 *
 * @example
 * ```ts
 * new ColorPicker("theme_color").defaultColor("blurple").required(true)
 * ```
 */
export class ColorPickerBuilder extends BaseBuilder<ColorPickerPayload> {
  constructor(data?: Partial<ColorPickerPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "ColorPickerBuilder", "custom_id");
      super({ type: ComponentKind.ColorPicker, custom_id: data });
    } else {
      super({ type: ComponentKind.ColorPicker, ...data });
    }
  }

  public setCustomId(customId: string): this {
    assertStringLength(
      customId,
      Limits.Common.MaxCustomIdLength,
      "ColorPickerBuilder",
      "custom_id"
    );
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  /**
   * Sets the pre-selected color (accepts named colors, hex strings, RGB tuples, integers, or `null`).
   */
  public setDefaultColor(color: ColorResolvable | null): this {
    if (color === null) {
      this.data.default = null;
    } else {
      this.data.default = parseColor(color, "ColorPickerBuilder");
    }
    return this;
  }

  /** Alias for `setDefaultColor` */
  public defaultColor(color: ColorResolvable | null): this {
    return this.setDefaultColor(color);
  }

  /** Alias for `setDefaultColor` */
  public setDefault(color: ColorResolvable | null): this {
    return this.setDefaultColor(color);
  }

  public clearDefaultColor(): this {
    delete this.data.default;
    return this;
  }

  public setRequired(required: boolean = true): this {
    this.data.required = required;
    return this;
  }

  public required(required: boolean = true): this {
    return this.setRequired(required);
  }

  public clone(): this {
    return new ColorPickerBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ColorPickerPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "ColorPickerBuilder", "custom_id");
    }

    return {
      type: ComponentKind.ColorPicker,
      custom_id: this.data.custom_id as string,
      ...(this.data.default !== undefined && { default: this.data.default }),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
