import { ComponentKind, TextDisplayPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, Limits } from "../validation/index.js";

/**
 * Builder for Text Display components (Type 10).
 * Supports full Discord Markdown (`#`, `##`, `###`, `-#`, bold, links, mentions, custom emojis).
 *
 * @example
 * ```ts
 * const title = new TextDisplay("## Welcome!");
 * ```
 */
export class TextDisplayBuilder extends BaseBuilder<TextDisplayPayload> {
  constructor(data?: Partial<TextDisplayPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.TextDisplay.MaxContentLength, "TextDisplayBuilder", "content");
      super({ type: ComponentKind.TextDisplay, content: data });
    } else {
      super({ type: ComponentKind.TextDisplay, ...data });
    }
  }

  /** Creates a `TextDisplayBuilder` from markdown text or joins multiple lines with `\n`. */
  public static from(...lines: string[]): TextDisplayBuilder {
    return new TextDisplayBuilder(lines.join("\n"));
  }

  /**
   * Sets the text content of the display.
   * Supports Discord markdown.
   */
  public setContent(content: string): this {
    assertStringLength(content, Limits.TextDisplay.MaxContentLength, "TextDisplayBuilder", "content");
    this.data.content = content;
    return this;
  }

  /** Alias for `setContent` */
  public content(content: string): this {
    return this.setContent(content);
  }

  /** Formats text as a Markdown heading (`#`, `##`, or `###`). */
  public heading(text: string, level: 1 | 2 | 3 = 2): this {
    const hashes = "#".repeat(level);
    return this.setContent(`${hashes} ${text}`);
  }

  /** Formats text using Discord's muted subtext markdown (`-# text`). */
  public subtext(text: string): this {
    return this.setContent(`-# ${text}`);
  }

  public clone(): this {
    return new TextDisplayBuilder(deepClone(this.data)) as this;
  }

  public toJSON(): Readonly<TextDisplayPayload> {
    assertRequired(this.data.content, "TextDisplayBuilder", "content");
    assertStringLength(
      this.data.content,
      Limits.TextDisplay.MaxContentLength,
      "TextDisplayBuilder",
      "content"
    );

    return {
      type: ComponentKind.TextDisplay,
      content: this.data.content,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
