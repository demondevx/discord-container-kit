import {
  ActionRowPayload,
  CollapsibleChildPayload,
  CollapsibleItemPayload,
  ComponentKind,
  FilePayload,
  MediaGalleryPayload,
  SectionPayload,
  SeparatorPayload,
  SpacingSize,
  TextDisplayPayload,
} from "../types/index.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { ActionRowBuilder, AnySelectBuilder } from "./ActionRowBuilder.js";
import { SectionBuilder, SectionTextResolvable } from "./SectionBuilder.js";
import { TextDisplayBuilder } from "./TextDisplayBuilder.js";
import {
  MediaGalleryBuilder,
  MediaGalleryItemResolvable,
} from "./MediaGalleryBuilder.js";
import { FileBuilder } from "./FileBuilder.js";
import { SeparatorBuilder } from "./SeparatorBuilder.js";
import { ButtonBuilder } from "./ButtonBuilder.js";
import { ThumbnailBuilder } from "./ThumbnailBuilder.js";
import { OverflowMenuBuilder } from "./OverflowMenuBuilder.js";

export type CollapsibleChildBuilder =
  | ActionRowBuilder
  | SectionBuilder
  | TextDisplayBuilder
  | MediaGalleryBuilder
  | FileBuilder
  | SeparatorBuilder;

export type CollapsibleChildResolvable =
  | CollapsibleChildBuilder
  | CollapsibleChildPayload;

function resolveCollapsibleChild(input: CollapsibleChildResolvable): CollapsibleChildBuilder {
  if (
    input instanceof ActionRowBuilder ||
    input instanceof SectionBuilder ||
    input instanceof TextDisplayBuilder ||
    input instanceof MediaGalleryBuilder ||
    input instanceof FileBuilder ||
    input instanceof SeparatorBuilder
  ) {
    return input.clone();
  }

  switch (input.type) {
    case ComponentKind.ActionRow:
      return new ActionRowBuilder(input);
    case ComponentKind.Section:
      return new SectionBuilder(input);
    case ComponentKind.TextDisplay:
      return new TextDisplayBuilder(input);
    case ComponentKind.MediaGallery:
      return new MediaGalleryBuilder(input);
    case ComponentKind.File:
      return new FileBuilder(input);
    case ComponentKind.Separator:
      return new SeparatorBuilder(input);
    default:
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "CollapsibleItemBuilder",
        "Unsupported component type inside CollapsibleItem."
      );
  }
}

/**
 * Builder for an expandable item inside a `CollapsibleBuilder` (discord.js 14.29.0 preview).
 * Displays a clickable header label, optional subtitle description, and 1-40 nested child components.
 */
export class CollapsibleItemBuilder {
  public readonly data: Partial<CollapsibleItemPayload>;
  private _components: CollapsibleChildBuilder[] = [];

  constructor(data?: Partial<CollapsibleItemPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(
        data,
        Limits.Collapsible.MaxLabelLength,
        "CollapsibleItemBuilder",
        "label"
      );
      this.data = { label: data };
    } else {
      this.data = { ...data };
      if (data?.components) {
        this._components = data.components.map(resolveCollapsibleChild);
      }
    }
  }

  /** Readonly view of child builders currently inside this collapsible item. */
  public get components(): readonly CollapsibleChildBuilder[] {
    return this._components;
  }

  public setLabel(label: string): this {
    assertStringLength(
      label,
      Limits.Collapsible.MaxLabelLength,
      "CollapsibleItemBuilder",
      "label"
    );
    this.data.label = label;
    return this;
  }

  public label(label: string): this {
    return this.setLabel(label);
  }

  public setDescription(description: string): this {
    assertStringLength(
      description,
      Limits.Collapsible.MaxDescriptionLength,
      "CollapsibleItemBuilder",
      "description"
    );
    this.data.description = description;
    return this;
  }

  public description(description: string): this {
    return this.setDescription(description);
  }

  public clearDescription(): this {
    delete this.data.description;
    return this;
  }

  /** Sets whether this item is expanded by default when first rendered (`false` by default). */
  public setExpanded(expanded: boolean = true): this {
    this.data.expanded = expanded;
    return this;
  }

  public expanded(expanded: boolean = true): this {
    return this.setExpanded(expanded);
  }

  // --- Core Child Management ---

  public addComponents(
    ...components: (CollapsibleChildResolvable | readonly CollapsibleChildResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(components);
    this._components.push(...flat.map(resolveCollapsibleChild));
    assertMaxItems(
      this._components,
      Limits.Collapsible.MaxChildren,
      "CollapsibleItemBuilder",
      "components"
    );
    return this;
  }

  public add(
    ...components: (CollapsibleChildResolvable | readonly CollapsibleChildResolvable[])[]
  ): this {
    return this.addComponents(...components);
  }

  /** Removes, replaces, or inserts child components at a specific index. */
  public spliceComponents(
    index: number,
    deleteCount: number,
    ...components: (CollapsibleChildResolvable | readonly CollapsibleChildResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(components).map(resolveCollapsibleChild);
    this._components.splice(index, deleteCount, ...resolved);
    assertMaxItems(
      this._components,
      Limits.Collapsible.MaxChildren,
      "CollapsibleItemBuilder",
      "components"
    );
    return this;
  }

  public clearComponents(): this {
    this._components = [];
    return this;
  }

  public clear(): this {
    return this.clearComponents();
  }

  // --- discord.js Typed Adders (with Callback / Raw JSON / Array Support) ---

  public addTextDisplayComponents(
    ...input: (
      | TextDisplayBuilder
      | TextDisplayPayload
      | ((b: TextDisplayBuilder) => TextDisplayBuilder)
      | readonly (
          | TextDisplayBuilder
          | TextDisplayPayload
          | ((b: TextDisplayBuilder) => TextDisplayBuilder)
        )[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new TextDisplayBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  public addSectionComponents(
    ...input: (
      | SectionBuilder
      | SectionPayload
      | ((b: SectionBuilder) => SectionBuilder)
      | readonly (SectionBuilder | SectionPayload | ((b: SectionBuilder) => SectionBuilder))[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new SectionBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  public addMediaGalleryComponents(
    ...input: (
      | MediaGalleryBuilder
      | MediaGalleryPayload
      | ((b: MediaGalleryBuilder) => MediaGalleryBuilder)
      | readonly (
          | MediaGalleryBuilder
          | MediaGalleryPayload
          | ((b: MediaGalleryBuilder) => MediaGalleryBuilder)
        )[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new MediaGalleryBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  public addSeparatorComponents(
    ...input: (
      | SeparatorBuilder
      | SeparatorPayload
      | ((b: SeparatorBuilder) => SeparatorBuilder)
      | readonly (
          | SeparatorBuilder
          | SeparatorPayload
          | ((b: SeparatorBuilder) => SeparatorBuilder)
        )[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new SeparatorBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  public addFileComponents(
    ...input: (
      | FileBuilder
      | FilePayload
      | ((b: FileBuilder) => FileBuilder)
      | readonly (FileBuilder | FilePayload | ((b: FileBuilder) => FileBuilder))[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new FileBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  public addActionRowComponents(
    ...input: (
      | ActionRowBuilder
      | ActionRowPayload
      | ((b: ActionRowBuilder) => ActionRowBuilder)
      | readonly (
          | ActionRowBuilder
          | ActionRowPayload
          | ((b: ActionRowBuilder) => ActionRowBuilder)
        )[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new ActionRowBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  // --- Fluent Shorthands ---

  public text(...blocks: (string | TextDisplayBuilder)[]): this {
    return this.addComponents(
      ...blocks.map((b) => (typeof b === "string" ? new TextDisplayBuilder(b) : b))
    );
  }

  public lines(...lines: string[]): this {
    return this.addComponents(new TextDisplayBuilder(lines.join("\n")));
  }

  public heading(text: string, level: 1 | 2 | 3 = 3): this {
    return this.addComponents(new TextDisplayBuilder().heading(text, level));
  }

  public footer(text: string): this {
    return this.addComponents(new TextDisplayBuilder().subtext(text));
  }

  public divider(spacing: "small" | "large" = "small"): this {
    return this.addComponents(
      new SeparatorBuilder({
        spacing: spacing === "large" ? SpacingSize.Large : SpacingSize.Small,
        divider: true,
      })
    );
  }

  public space(spacing: "small" | "large" = "small"): this {
    return this.addComponents(SeparatorBuilder.space(spacing));
  }

  public section(
    text: string | readonly SectionTextResolvable[],
    accessory?: ThumbnailBuilder | ButtonBuilder | OverflowMenuBuilder | string
  ): this {
    const sec = new SectionBuilder();
    if (typeof text === "string") {
      sec.addTextDisplays(text);
    } else {
      sec.addTextDisplays(...text);
    }
    if (accessory !== undefined) sec.setAccessory(accessory);
    return this.addComponents(sec);
  }

  public buttons(...buttons: ButtonBuilder[]): this {
    for (let i = 0; i < buttons.length; i += Limits.ActionRow.MaxButtons) {
      this.addComponents(
        new ActionRowBuilder().addComponents(...buttons.slice(i, i + Limits.ActionRow.MaxButtons))
      );
    }
    return this;
  }

  public select(menu: AnySelectBuilder): this {
    return this.addComponents(new ActionRowBuilder().addComponents(menu));
  }

  public gallery(...items: MediaGalleryItemResolvable[]): this {
    return this.addComponents(new MediaGalleryBuilder().addItems(...items));
  }

  public image(url: string, options?: { description?: string; spoiler?: boolean }): this {
    return this.gallery({ url, description: options?.description, spoiler: options?.spoiler });
  }

  public file(urlOrBuilder: string | FileBuilder, options?: { spoiler?: boolean }): this {
    const fb =
      urlOrBuilder instanceof FileBuilder ? urlOrBuilder.clone() : new FileBuilder(urlOrBuilder);
    if (options?.spoiler !== undefined) fb.spoiler(options.spoiler);
    return this.addComponents(fb);
  }

  public clone(): CollapsibleItemBuilder {
    const cloned = new CollapsibleItemBuilder(deepClone(this.data));
    cloned._components = this._components.map((c) => c.clone());
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<CollapsibleItemPayload> {
    if (validationOverride) {
      assertRequired(this.data.label, "CollapsibleItemBuilder", "label");
      assertRequired(
        this._components.length > 0 ? true : undefined,
        "CollapsibleItemBuilder",
        "components"
      );
      assertMaxItems(
        this._components,
        Limits.Collapsible.MaxChildren,
        "CollapsibleItemBuilder",
        "components"
      );
    }

    return {
      label: this.data.label as string,
      ...(this.data.description !== undefined && { description: this.data.description }),
      ...(this.data.expanded !== undefined && { expanded: this.data.expanded }),
      components: this._components.map(
        (c) => c.toJSON(validationOverride) as CollapsibleChildPayload
      ),
    };
  }
}
