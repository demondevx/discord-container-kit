import { emitDebug } from "../config/index.js";
import {
  ButtonPayload,
  ComponentKind,
  OverflowMenuPayload,
  SectionPayload,
  TextDisplayPayload,
  ThumbnailPayload,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertMaxItems, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { TextDisplayBuilder } from "./TextDisplayBuilder.js";
import { ThumbnailBuilder } from "./ThumbnailBuilder.js";
import { ButtonBuilder } from "./ButtonBuilder.js";
import { OverflowMenuBuilder } from "./OverflowMenuBuilder.js";

export type SectionTextResolvable =
  | string
  | TextDisplayBuilder
  | TextDisplayPayload
  | ((builder: TextDisplayBuilder) => TextDisplayBuilder);

export type SectionAccessoryBuilder =
  | ThumbnailBuilder
  | ButtonBuilder
  | OverflowMenuBuilder;

function resolveSectionText(input: SectionTextResolvable): TextDisplayBuilder {
  if (typeof input === "function") {
    return input(new TextDisplayBuilder()).clone();
  }
  if (typeof input === "string") {
    return new TextDisplayBuilder(input);
  }
  if (input instanceof TextDisplayBuilder) {
    return input.clone();
  }
  return new TextDisplayBuilder(input);
}

/**
 * Builder for Section components (Type 9).
 * Groups 1-3 `TextDisplay` blocks alongside a `Thumbnail`, `Button`, or `OverflowMenu` accessory.
 */
export class SectionBuilder extends BaseBuilder<SectionPayload> {
  private _textDisplays: TextDisplayBuilder[] = [];
  private _accessoryBuilder?: SectionAccessoryBuilder;

  constructor(data?: Partial<SectionPayload>) {
    super({ type: ComponentKind.Section, ...data });

    if (data?.components) {
      this._textDisplays = data.components.map((c) => new TextDisplayBuilder(c));
    }

    if (data?.accessory) {
      if (data.accessory.type === ComponentKind.Thumbnail) {
        this._accessoryBuilder = new ThumbnailBuilder(data.accessory);
      } else if (data.accessory.type === ComponentKind.Button) {
        this._accessoryBuilder = new ButtonBuilder(data.accessory);
      } else if (data.accessory.type === ComponentKind.OverflowMenu) {
        this._accessoryBuilder = new OverflowMenuBuilder(data.accessory);
      }
    }
  }

  /** Readonly view of the TextDisplay builders inside this Section. */
  public get components(): readonly TextDisplayBuilder[] {
    return this._textDisplays;
  }

  /** Readonly view of the current accessory builder attached to this Section (if any). */
  public get currentAccessory(): SectionAccessoryBuilder | undefined {
    return this._accessoryBuilder;
  }

  /**
   * Adds 1 to 3 text displays (accepts strings, builders, raw payloads, callbacks, or arrays).
   */
  public addTextDisplays(
    ...displays: (SectionTextResolvable | readonly SectionTextResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(displays);
    this._textDisplays.push(...flat.map(resolveSectionText));
    assertMaxItems(
      this._textDisplays,
      Limits.Section.MaxTextDisplays,
      "SectionBuilder",
      "components (TextDisplays)"
    );
    return this;
  }

  /** Alias matching discord.js `SectionBuilder#addTextDisplayComponents(...)`. */
  public addTextDisplayComponents(
    ...displays: (SectionTextResolvable | readonly SectionTextResolvable[])[]
  ): this {
    return this.addTextDisplays(...displays);
  }

  /** Alias for `addTextDisplays`. */
  public add(...displays: (SectionTextResolvable | readonly SectionTextResolvable[])[]): this {
    return this.addTextDisplays(...displays);
  }

  /** Alias for `addTextDisplays`. */
  public text(...displays: (SectionTextResolvable | readonly SectionTextResolvable[])[]): this {
    return this.addTextDisplays(...displays);
  }

  /**
   * Removes, replaces, or inserts TextDisplay components at a specific index.
   */
  public spliceTextDisplayComponents(
    index: number,
    deleteCount: number,
    ...displays: (SectionTextResolvable | readonly SectionTextResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(displays).map(resolveSectionText);
    this._textDisplays.splice(index, deleteCount, ...resolved);
    assertMaxItems(
      this._textDisplays,
      Limits.Section.MaxTextDisplays,
      "SectionBuilder",
      "components (TextDisplays)"
    );
    return this;
  }

  public clearTextDisplays(): this {
    this._textDisplays = [];
    return this;
  }

  public clear(): this {
    this.clearTextDisplays();
    this.clearAccessory();
    return this;
  }

  /**
   * Attaches a `ThumbnailBuilder`, `ButtonBuilder`, `OverflowMenuBuilder`, or thumbnail image URL string as the section's accessory.
   */
  public setAccessory(
    accessory:
      | SectionAccessoryBuilder
      | ThumbnailPayload
      | ButtonPayload
      | OverflowMenuPayload
      | string
  ): this {
    if (typeof accessory === "string") {
      this._accessoryBuilder = new ThumbnailBuilder(accessory);
    } else if (
      accessory instanceof ThumbnailBuilder ||
      accessory instanceof ButtonBuilder ||
      accessory instanceof OverflowMenuBuilder
    ) {
      this._accessoryBuilder = accessory.clone();
    } else if (accessory.type === ComponentKind.Thumbnail) {
      this._accessoryBuilder = new ThumbnailBuilder(accessory);
    } else if (accessory.type === ComponentKind.Button) {
      this._accessoryBuilder = new ButtonBuilder(accessory);
    } else if (accessory.type === ComponentKind.OverflowMenu) {
      this._accessoryBuilder = new OverflowMenuBuilder(accessory);
    } else {
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "SectionBuilder",
        "Unsupported Section accessory type."
      );
    }
    return this;
  }

  /** Alias for `setAccessory`. */
  public accessory(
    accessory:
      | SectionAccessoryBuilder
      | ThumbnailPayload
      | ButtonPayload
      | OverflowMenuPayload
      | string
  ): this {
    return this.setAccessory(accessory);
  }

  /** Sets a Thumbnail accessory (matching discord.js `SectionBuilder#setThumbnailAccessory(...)`). */
  public setThumbnailAccessory(
    input:
      | ThumbnailBuilder
      | ThumbnailPayload
      | string
      | ((builder: ThumbnailBuilder) => ThumbnailBuilder)
  ): this {
    if (typeof input === "function") {
      this._accessoryBuilder = input(new ThumbnailBuilder()).clone();
    } else if (typeof input === "string") {
      this._accessoryBuilder = new ThumbnailBuilder(input);
    } else if (input instanceof ThumbnailBuilder) {
      this._accessoryBuilder = input.clone();
    } else {
      this._accessoryBuilder = new ThumbnailBuilder(input);
    }
    return this;
  }

  /** Sets a Button accessory (matching discord.js `SectionBuilder#setButtonAccessory(...)`). */
  public setButtonAccessory(
    input: ButtonBuilder | ButtonPayload | ((builder: ButtonBuilder) => ButtonBuilder)
  ): this {
    if (typeof input === "function") {
      this._accessoryBuilder = input(new ButtonBuilder()).clone();
    } else if (input instanceof ButtonBuilder) {
      this._accessoryBuilder = input.clone();
    } else {
      this._accessoryBuilder = new ButtonBuilder(input);
    }
    return this;
  }

  /** Sets an OverflowMenu accessory (matching discord.js 14.29.0 `SectionBuilder#setOverflowMenuAccessory(...)`). */
  public setOverflowMenuAccessory(
    input:
      | OverflowMenuBuilder
      | OverflowMenuPayload
      | ((builder: OverflowMenuBuilder) => OverflowMenuBuilder)
  ): this {
    if (typeof input === "function") {
      this._accessoryBuilder = input(new OverflowMenuBuilder()).clone();
    } else if (input instanceof OverflowMenuBuilder) {
      this._accessoryBuilder = input.clone();
    } else {
      this._accessoryBuilder = new OverflowMenuBuilder(input);
    }
    return this;
  }

  /** Shorthand to attach a Thumbnail accessory directly from a URL. */
  public thumbnail(
    url: string,
    options?: { description?: string; spoiler?: boolean }
  ): this {
    const thumb = new ThumbnailBuilder(url);
    if (options?.description !== undefined) thumb.description(options.description);
    if (options?.spoiler !== undefined) thumb.spoiler(options.spoiler);
    this._accessoryBuilder = thumb;
    return this;
  }

  /** Shorthand to attach a Button accessory to the section. */
  public button(
    button: ButtonBuilder | ButtonPayload | ((builder: ButtonBuilder) => ButtonBuilder)
  ): this {
    return this.setButtonAccessory(button);
  }

  /** Shorthand to attach an OverflowMenu accessory to the section. */
  public overflowMenu(
    menu:
      | OverflowMenuBuilder
      | OverflowMenuPayload
      | ((builder: OverflowMenuBuilder) => OverflowMenuBuilder)
  ): this {
    return this.setOverflowMenuAccessory(menu);
  }

  public clearAccessory(): this {
    this._accessoryBuilder = undefined;
    return this;
  }

  public clone(): this {
    const cloned = new SectionBuilder(deepClone(this.data));
    cloned._textDisplays = this._textDisplays.map((c) => c.clone());
    if (this._accessoryBuilder) {
      cloned._accessoryBuilder = this._accessoryBuilder.clone();
    }
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<SectionPayload> {
    if (validationOverride) {
      if (this._textDisplays.length === 0) {
        throw new BuilderError(
          ErrorCode.MissingRequired,
          "SectionBuilder",
          "Section must contain at least 1 TextDisplay."
        );
      }

      if (this._textDisplays.length > Limits.Section.MaxTextDisplays) {
        throw new BuilderError(
          ErrorCode.ExceedsMaxItems,
          "SectionBuilder",
          `Section can contain at most ${Limits.Section.MaxTextDisplays} TextDisplays.`
        );
      }
    }

    const components = this._textDisplays.map((t) =>
      structuredClone(t.toJSON(validationOverride))
    );

    const json: SectionPayload = {
      type: ComponentKind.Section,
      components,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };

    const accessoryRaw = this._accessoryBuilder?.toJSON?.(validationOverride);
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
