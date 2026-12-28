import { CheckboxPayload, ComponentKind } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, Limits } from "../validation/index.js";

/**
 * Builder for Modal V2 single Checkbox components (Type 23).
 * Placed inside a `LabelBuilder` within a Modal.
 */
export class CheckboxBuilder extends BaseBuilder<CheckboxPayload> {
  constructor(data?: Partial<CheckboxPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "CheckboxBuilder", "custom_id");
      super({ type: ComponentKind.Checkbox, custom_id: data });
    } else {
      super({ type: ComponentKind.Checkbox, ...data });
    }
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "CheckboxBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public setDefault(isDefault: boolean = true): this {
    this.data.default = isDefault;
    return this;
  }

  public default(isDefault: boolean = true): this {
    return this.setDefault(isDefault);
  }

  public checked(isChecked: boolean = true): this {
    return this.setDefault(isChecked);
  }

  public clone(): this {
    return new CheckboxBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<CheckboxPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "CheckboxBuilder", "custom_id");
    }

    return {
      type: ComponentKind.Checkbox,
      custom_id: this.data.custom_id as string,
      ...(this.data.default !== undefined && { default: this.data.default }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
