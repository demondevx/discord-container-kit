import { ComponentKind, FilePayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertUrl } from "../validation/index.js";

function normalizeFileUrl(input: string): string {
  const trimmed = input.trim();
  if (
    trimmed.startsWith("attachment://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  ) {
    return trimmed;
  }
  if (trimmed.length > 0 && !trimmed.includes("://")) {
    return `attachment://${trimmed}`;
  }
  return trimmed;
}

/**
 * Builder for File components (Type 13).
 * Displays an uploaded attachment cleanly inside a Container or V2 Message.
 *
 * @example
 * ```ts
 * new File("invoice.pdf") // Automatically resolves to "attachment://invoice.pdf"
 * ```
 */
export class FileBuilder extends BaseBuilder<FilePayload> {
  constructor(data?: Partial<FilePayload> | string) {
    if (typeof data === "string") {
      const normalized = normalizeFileUrl(data);
      assertUrl(normalized, "FileBuilder", "url");
      super({ type: ComponentKind.File, file: { url: normalized } });
    } else {
      super({ type: ComponentKind.File, ...data });
    }
  }

  /**
   * Sets the file URL or attachment filename.
   * Plain filenames like `"logs.txt"` are automatically prefixed with `"attachment://"`.
   */
  public setFileUrl(url: string): this {
    const normalized = normalizeFileUrl(url);
    assertUrl(normalized, "FileBuilder", "url");
    this.data.file = { url: normalized };
    return this;
  }

  /** Alias for `setFileUrl` */
  public url(url: string): this {
    return this.setFileUrl(url);
  }

  /** Alias for `setFileUrl` */
  public filename(name: string): this {
    return this.setFileUrl(name);
  }

  /**
   * Sets the spoiler overlay.
   */
  public setSpoiler(spoiler: boolean): this {
    this.data.spoiler = spoiler;
    return this;
  }

  /** Alias for `setSpoiler(true)` */
  public spoiler(spoiler: boolean = true): this {
    return this.setSpoiler(spoiler);
  }

  public clone(): this {
    return new FileBuilder(deepClone(this.data)) as this;
  }

  public toJSON(): Readonly<FilePayload> {
    assertRequired(this.data.file?.url, "FileBuilder", "file.url");

    return {
      type: ComponentKind.File,
      file: { url: this.data.file.url },
      ...(this.data.spoiler !== undefined && { spoiler: this.data.spoiler }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
