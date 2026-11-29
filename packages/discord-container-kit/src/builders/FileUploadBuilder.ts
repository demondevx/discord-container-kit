import { ComponentKind, FileUploadPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, assertRange, Limits } from "../validation/index.js";

/**
 * Builder for Modal V2 File Upload components (Type 19).
 * Must be placed inside a `LabelBuilder` when used in Modals.
 */
export class FileUploadBuilder extends BaseBuilder<FileUploadPayload> {
  constructor(data?: Partial<FileUploadPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "FileUploadBuilder", "custom_id");
      super({ type: ComponentKind.FileUpload, custom_id: data });
    } else {
      super({ type: ComponentKind.FileUpload, ...data });
    }
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "FileUploadBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public setMinValues(minValues: number): this {
    assertRange(
      minValues,
      Limits.FileUpload.MinValues,
      Limits.FileUpload.MaxValues,
      "FileUploadBuilder",
      "min_values"
    );
    this.data.min_values = minValues;
    return this;
  }

  public minValues(minValues: number): this {
    return this.setMinValues(minValues);
  }

  public setMaxValues(maxValues: number): this {
    assertRange(maxValues, 1, Limits.FileUpload.MaxValues, "FileUploadBuilder", "max_values");
    this.data.max_values = maxValues;
    return this;
  }

  public maxValues(maxValues: number): this {
    return this.setMaxValues(maxValues);
  }

  public setRequired(required: boolean = true): this {
    this.data.required = required;
    return this;
  }

  public required(required: boolean = true): this {
    return this.setRequired(required);
  }

  public clone(): this {
    return new FileUploadBuilder(deepClone(this.data)) as this;
  }

  public toJSON(): Readonly<FileUploadPayload> {
    assertRequired(this.data.custom_id, "FileUploadBuilder", "custom_id");

    return {
      type: ComponentKind.FileUpload,
      custom_id: this.data.custom_id,
      ...(this.data.min_values !== undefined && { min_values: this.data.min_values }),
      ...(this.data.max_values !== undefined && { max_values: this.data.max_values }),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
