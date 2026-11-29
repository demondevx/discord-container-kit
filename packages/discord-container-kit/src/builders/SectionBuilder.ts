import { emitDebug } from "../config/index.js";
import { ComponentKind, SectionPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertMaxItems, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { TextDisplayBuilder } from "./TextDisplayBuilder.js";
import { ThumbnailBuilder } from "./ThumbnailBuilder.js";
import { ButtonBuilder } from "./ButtonBuilder.js";

export type SectionTextResolvable = string | TextDisplayBuilder;

/**
 * Builder for Section components (Type 9).
 * Groups 1-3 `TextDisplay` blocks alongside an optional `Thumbnail` or `Button` accessory.
 *
 * @example
 * ```ts
 * const section = new Section()
 *   .add("### User Profile", "Level 42 • Server Booster")
 *   .thumbnail("https://cdn.discordapp.com/embed/avatars/0.png");
 * ```
 */
export class SectionBuilder extends BaseBuilder<SectionPayload> {
  private textDisplays: TextDisplayBuilder[] = [];
  private accessoryBuilder?: ThumbnailBuilder | ButtonBuilder;

  constructor(data?: Partial<SectionPayload>) {
    super({ type: ComponentKind.Section, ...data });

    if (data?.components) {
      this.textDisplays = data.components.map((c) => new TextDisplayBuilder(c));
    }

    if (data?.accessory) {
      if (data.accessory.type === ComponentKind.Thumbnail) {
        this.accessoryBuilder = new ThumbnailBuilder(data.accessory);
      } else if (data.accessory.type === ComponentKind.Button) {
        this.accessoryBuilder = new ButtonBuilder(data.accessory);
      }
    }
  }

  /**
   * Adds 1 to 3 text displays (accepts raw markdown strings or `TextDisplayBuilder` instances).
   */
  public addTextDisplays(...displays: SectionTextResolvable[]): this {
    const resolved = displays.map((d) =>
      typeof d === "string" ? new TextDisplayBuilder(d) : d.clone()
    );
    this.textDisplays.push(...resolved);
    assertMaxItems(
      this.textDisplays,
      Limits.Section.MaxTextDisplays,
      "SectionBuilder",
      "components (TextDisplays)"
    );
    return this;
  }

  /** Alias for `addTextDisplays` — accepts strings or `TextDisplayBuilder` instances. */
  public add(...displays: SectionTextResolvable[]): this {
    return this.addTextDisplays(...displays);
  }

  /** Alias for `addTextDisplays` */
  public text(...displays: SectionTextResolvable[]): this {
    return this.addTextDisplays(...displays);
  }

  public clearTextDisplays(): this {
    this.textDisplays = [];
    return this;
  }

  public clear(): this {
    this.clearTextDisplays();
    this.clearAccessory();
    return this;
  }

  /**
   * Attaches a `ThumbnailBuilder`, `ButtonBuilder`, or thumbnail image URL string as the section's right-side accessory.
   */
  public setAccessory(accessory: ThumbnailBuilder | ButtonBuilder | string): this {
    if (typeof accessory === "string") {
      this.accessoryBuilder = new ThumbnailBuilder(accessory);
    } else {
      this.accessoryBuilder = accessory.clone();
    }
    return this;
  }

  /** Alias for `setAccessory` */
  public accessory(accessory: ThumbnailBuilder | ButtonBuilder | string): this {
    return this.setAccessory(accessory);
  }

  /**
   * Shorthand to attach a Thumbnail accessory directly from a URL.
   */
  public thumbnail(
    url: string,
    options?: { description?: string; spoiler?: boolean }
  ): this {
    const thumb = new ThumbnailBuilder(url);
    if (options?.description !== undefined) thumb.description(options.description);
    if (options?.spoiler !== undefined) thumb.spoiler(options.spoiler);
    this.accessoryBuilder = thumb;
    return this;
  }

  /**
   * Shorthand to attach a Button accessory to the section.
   */
  public button(button: ButtonBuilder): this {
    this.accessoryBuilder = button.clone();
    return this;
  }

  public clearAccessory(): this {
    this.accessoryBuilder = undefined;
    return this;
  }

  public clone(): this {
    const cloned = new SectionBuilder(deepClone(this.data));
    cloned.textDisplays = this.textDisplays.map((c) => c.clone());
    if (this.accessoryBuilder) {
      cloned.accessoryBuilder = this.accessoryBuilder.clone();
    }
    return cloned as this;
  }

  public toJSON(): Readonly<SectionPayload> {
    if (this.textDisplays.length === 0) {
      throw new BuilderError(
        ErrorCode.MissingRequired,
        "SectionBuilder",
        "Section must contain at least 1 TextDisplay."
      );
    }

    if (this.textDisplays.length > Limits.Section.MaxTextDisplays) {
      throw new BuilderError(
        ErrorCode.ExceedsMaxItems,
        "SectionBuilder",
        `Section can contain at most ${Limits.Section.MaxTextDisplays} TextDisplays.`
      );
    }

    const components = this.textDisplays.map((t) => structuredClone(t.toJSON()));

    const json: SectionPayload = {
      type: ComponentKind.Section,
      components,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };

    const accessoryRaw = this.accessoryBuilder?.toJSON?.();
    if (accessoryRaw) {
      json.accessory = structuredClone(accessoryRaw);
    }

    emitDebug(
      "SectionBuilder",
      `Serialized section (${components.length} text block(s), accessory=${json.accessory ? json.accessory.type : "none"})`
    );

    return json;
  }
}
