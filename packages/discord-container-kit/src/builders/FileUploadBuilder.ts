import { ComponentKind, FileUploadPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  assertRange,
  Limits,
} from "../validation/index.js";

/**
 * Builder for Modal V2 File Upload components (Type 19).
 * Must be placed inside a `LabelBuilder` when used in Modals.
 * Supports file type filtering (`setFileTypes`, `addFileTypes`, `clearFileTypes`) matching discord.js 14.28+.
 */
export class FileUploadBuilder extends BaseBuilder<FileUploadPayload> {
  private _fileTypes?: string[];

  constructor(data?: Partial<FileUploadPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "FileUploadBuilder", "custom_id");
      super({ type: ComponentKind.FileUpload, custom_id: data });
    } else {
      super({ type: ComponentKind.FileUpload, ...data });
      if (data?.file_types) {
        this._fileTypes = [...data.file_types];
      }
    }
  }

  /** Readonly view of allowed file types (if restricted). */
  public get allowedFileTypes(): readonly string[] | undefined {
    return this._fileTypes;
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

  /**
   * Sets allowed file categories (`"image"`, `"video"`, `"audio"`) or extensions (`".pdf"`, `".png"`), max 10.
   */
  public setFileTypes(...fileTypes: (string | readonly string[])[]): this {
    const flat = normalizeRestOrArray(fileTypes);
    assertMaxItems(flat, Limits.FileUpload.MaxFileTypes, "FileUploadBuilder", "file_types");
    this._fileTypes = [...flat];
    this.data.file_types = [...flat];
    return this;
  }

  /** Alias for `setFileTypes`. */
  public fileTypes(...fileTypes: (string | readonly string[])[]): this {
    return this.setFileTypes(...fileTypes);
  }

  /** Appends additional allowed file types (max 10 total). */
  public addFileTypes(...fileTypes: (string | readonly string[])[]): this {
    const flat = normalizeRestOrArray(fileTypes);
    const next = [...(this._fileTypes ?? []), ...flat];
    assertMaxItems(next, Limits.FileUpload.MaxFileTypes, "FileUploadBuilder", "file_types");
    this._fileTypes = next;
    this.data.file_types = [...next];
    return this;
  }

  /** Clears all file type restrictions (allows any file). */
  public clearFileTypes(): this {
    this._fileTypes = undefined;
    delete this.data.file_types;
    return this;
  }

  public clone(): this {
    const cloned = new FileUploadBuilder(deepClone(this.data));
    if (this._fileTypes) {
      cloned._fileTypes = [...this._fileTypes];
    }
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<FileUploadPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "FileUploadBuilder", "custom_id");
      if (this._fileTypes) {
        assertMaxItems(
          this._fileTypes,
          Limits.FileUpload.MaxFileTypes,
          "FileUploadBuilder",
          "file_types"
        );
      }
    }

    return {
      type: ComponentKind.FileUpload,
      custom_id: this.data.custom_id as string,
      ...(this.data.min_values !== undefined && { min_values: this.data.min_values }),
      ...(this.data.max_values !== undefined && { max_values: this.data.max_values }),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this._fileTypes !== undefined && this._fileTypes.length > 0 && {
        file_types: [...this._fileTypes],
      }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
