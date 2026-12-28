import { emitDebug } from "../config/index.js";
import {
  ActionRowPayload,
  AnyComponentPayload,
  CollapsiblePayload,
  ComponentKind,
  ContainerChildPayload,
  ContainerPayload,
  EmbedLike,
  FilePayload,
  MediaGalleryPayload,
  OverflowMenuPayload,
  SectionPayload,
  SeparatorPayload,
  SpacingSize,
  SpacingSizeType,
  TextDisplayPayload,
  V2MessageOptions,
  V2MessagePayload,
  V2ReplyOptions,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertRequired, assertMaxItems, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { ColorResolvable, parseColor } from "../utilities/color.js";
import { createV2Message } from "../utilities/message.js";
import { convertEmbedToContainer, JSONEncodableEmbed } from "../utilities/embedConverter.js";
import {
  ActionRowBuilder,
  ActionRowChildResolvable,
  AnySelectBuilder,
} from "./ActionRowBuilder.js";
import { SectionBuilder, SectionTextResolvable } from "./SectionBuilder.js";
import { TextDisplayBuilder } from "./TextDisplayBuilder.js";
import {
  MediaGalleryBuilder,
  MediaGalleryItemResolvable,
} from "./MediaGalleryBuilder.js";
import { FileBuilder } from "./FileBuilder.js";
import { SeparatorBuilder } from "./SeparatorBuilder.js";
import { ThumbnailBuilder } from "./ThumbnailBuilder.js";
import { ButtonBuilder } from "./ButtonBuilder.js";
import {
  StringSelectBuilder,
  StringSelectOptionResolvable,
} from "./StringSelectBuilder.js";
import { UserSelectBuilder } from "./UserSelectBuilder.js";
import { RoleSelectBuilder } from "./RoleSelectBuilder.js";
import { MentionableSelectBuilder } from "./MentionableSelectBuilder.js";
import { ChannelSelectBuilder } from "./ChannelSelectBuilder.js";
import {
  CollapsibleBuilder,
  CollapsibleItemResolvable,
} from "./CollapsibleBuilder.js";
import {
  OverflowMenuBuilder,
  OverflowMenuGroupResolvable,
} from "./OverflowMenuBuilder.js";

export type ContainerChildBuilder =
  | ActionRowBuilder
  | SectionBuilder
  | TextDisplayBuilder
  | MediaGalleryBuilder
  | FileBuilder
  | SeparatorBuilder
  | CollapsibleBuilder;

export type ContainerChildResolvable =
  | ContainerChildBuilder
  | ContainerChildPayload;

export type SectionAccessoryShorthand =
  | ThumbnailBuilder
  | ButtonBuilder
  | OverflowMenuBuilder
  | string
  | {
      thumbnail?:
        | string
        | ThumbnailBuilder
        | { url: string; description?: string; spoiler?: boolean };
      button?: ButtonBuilder;
      overflowMenu?: OverflowMenuBuilder | OverflowMenuPayload;
    };

export type SeparatorShorthand =
  | SeparatorBuilder
  | "small"
  | "large"
  | { spacing?: "small" | "large" | SpacingSizeType; divider?: boolean };

function resolveContainerChild(input: ContainerChildResolvable): ContainerChildBuilder {
  if (
    input instanceof ActionRowBuilder ||
    input instanceof SectionBuilder ||
    input instanceof TextDisplayBuilder ||
    input instanceof MediaGalleryBuilder ||
    input instanceof FileBuilder ||
    input instanceof SeparatorBuilder ||
    input instanceof CollapsibleBuilder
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
    case ComponentKind.Collapsible:
      return new CollapsibleBuilder(input);
    default:
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "ContainerBuilder",
        `Unsupported component type inside Container.`
      );
  }
}

/**
 * Fluent builder for Discord Components V2 Containers (Type 17).
 * Full parity with `discord.js 14.29.0` (`Collapsible`, `OverflowMenu`, `spliceComponents`,
 * public `components` & `data`, callbacks, arrays, raw JSON, `clearId`, `toJSON(false)`)
 * PLUS ultra-clean chainable shorthands, presets, and Embed migration.
 */
export class ContainerBuilder extends BaseBuilder<ContainerPayload> {
  private _components: ContainerChildBuilder[] = [];

  constructor(data?: Partial<ContainerPayload>) {
    super({ type: ComponentKind.Container, ...data });

    if (data?.components) {
      this._components = data.components.map((c) =>
        resolveContainerChild(c as ContainerChildPayload)
      );
    }
  }

  /** Readonly view of child builders currently inside this Container (matches discord.js). */
  public get components(): readonly ContainerChildBuilder[] {
    return this._components;
  }

  // --- Static Presets & Converters ---

  /** Creates a green Success alert container. */
  public static success(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("green");
    return description
      ? c.lines(`### ✅ ${title}`, description)
      : c.text(`### ✅ ${title}`);
  }

  /** Creates a red Error alert container. */
  public static error(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("red");
    return description
      ? c.lines(`### ❌ ${title}`, description)
      : c.text(`### ❌ ${title}`);
  }

  /** Creates a yellow Warning alert container. */
  public static warning(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("yellow");
    return description
      ? c.lines(`### ⚠️ ${title}`, description)
      : c.text(`### ⚠️ ${title}`);
  }

  /** Alias for `ContainerBuilder.warning(...)`. */
  public static warn(title: string, description?: string): ContainerBuilder {
    return ContainerBuilder.warning(title, description);
  }

  /** Creates a blurple Info alert container. */
  public static info(title: string, description?: string): ContainerBuilder {
    const c = new ContainerBuilder().accent("blurple");
    return description
      ? c.lines(`### ℹ️ ${title}`, description)
      : c.text(`### ℹ️ ${title}`);
  }

  /**
   * Converts a legacy `discord.js` `EmbedBuilder` or raw Discord API Embed JSON
   * into a Components V2 `ContainerBuilder`.
   */
  public static fromEmbed(embed: EmbedLike | JSONEncodableEmbed): ContainerBuilder {
    return convertEmbedToContainer(embed, () => new ContainerBuilder());
  }

  // --- Styling & Metadata ---

  public setAccentColor(color: ColorResolvable | null): this {
    if (color === null) {
      this.data.accent_color = null;
    } else {
      this.data.accent_color = parseColor(color, "ContainerBuilder");
    }
    return this;
  }

  public accent(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  public setColor(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  public color(color: ColorResolvable | null): this {
    return this.setAccentColor(color);
  }

  public clearAccentColor(): this {
    delete this.data.accent_color;
    return this;
  }

  public setSpoiler(spoiler: boolean): this {
    this.data.spoiler = spoiler;
    return this;
  }

  public spoiler(spoiler: boolean = true): this {
    return this.setSpoiler(spoiler);
  }

  // --- Core Child Management ---

  public addComponents(
    ...components: (ContainerChildResolvable | readonly ContainerChildResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(components);
    this._components.push(...flat.map(resolveContainerChild));
    assertMaxItems(
      this._components,
      Limits.Container.MaxChildren,
      "ContainerBuilder",
      "components"
    );
    return this;
  }

  public add(
    ...components: (ContainerChildResolvable | readonly ContainerChildResolvable[])[]
  ): this {
    return this.addComponents(...components);
  }

  /**
   * Removes, replaces, or inserts child components at a specific index (matches discord.js `ContainerBuilder#spliceComponents`).
   */
  public spliceComponents(
    index: number,
    deleteCount: number,
    ...components: (ContainerChildResolvable | readonly ContainerChildResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(components).map(resolveContainerChild);
    this._components.splice(index, deleteCount, ...resolved);
    assertMaxItems(
      this._components,
      Limits.Container.MaxChildren,
      "ContainerBuilder",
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

  // --- discord.js 14.29.0 Typed Adders (Builders, Callbacks, Raw JSON, or Arrays) ---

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

  public addCollapsibleComponents(
    ...input: (
      | CollapsibleBuilder
      | CollapsiblePayload
      | ((b: CollapsibleBuilder) => CollapsibleBuilder)
      | readonly (
          | CollapsibleBuilder
          | CollapsiblePayload
          | ((b: CollapsibleBuilder) => CollapsibleBuilder)
        )[]
    )[]
  ): this {
    const items = normalizeRestOrArray(input).map((entry) =>
      typeof entry === "function" ? entry(new CollapsibleBuilder()) : entry
    );
    return this.addComponents(...items);
  }

  // --- Fluent Shorthands (Every V2 Child Component!) ---

  public text(...blocks: (string | TextDisplayBuilder)[]): this {
    const items = blocks.map((b) =>
      typeof b === "string" ? new TextDisplayBuilder(b) : b
    );
    return this.addComponents(...items);
  }

  public lines(...lines: string[]): this {
    return this.addComponents(new TextDisplayBuilder(lines.join("\n")));
  }

  public heading(text: string, level: 1 | 2 | 3 = 2): this {
    return this.addComponents(new TextDisplayBuilder().heading(text, level));
  }

  public subtext(text: string): this {
    return this.addComponents(new TextDisplayBuilder().subtext(text));
  }

  public footer(text: string): this {
    return this.subtext(text);
  }

  public separator(options?: SeparatorShorthand): this {
    if (options instanceof SeparatorBuilder) {
      return this.addComponents(options);
    }
    if (options === undefined || options === "small") {
      return this.addComponents(SeparatorBuilder.small(true));
    }
    if (options === "large") {
      return this.addComponents(SeparatorBuilder.large(true));
    }
    const sep = new SeparatorBuilder();
    if (options.spacing !== undefined) sep.spacing(options.spacing);
    if (options.divider !== undefined) sep.divider(options.divider);
    return this.addComponents(sep);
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
    textOrSection: SectionBuilder | string | readonly SectionTextResolvable[],
    accessory?: SectionAccessoryShorthand
  ): this {
    if (textOrSection instanceof SectionBuilder) {
      return this.addComponents(textOrSection);
    }

    const sec = new SectionBuilder();
    if (typeof textOrSection === "string") {
      sec.addTextDisplays(textOrSection);
    } else {
      sec.addTextDisplays(...textOrSection);
    }

    if (accessory !== undefined) {
      if (
        accessory instanceof ThumbnailBuilder ||
        accessory instanceof ButtonBuilder ||
        accessory instanceof OverflowMenuBuilder ||
        typeof accessory === "string"
      ) {
        sec.setAccessory(accessory);
      } else if (accessory.button) {
        sec.setAccessory(accessory.button);
      } else if (accessory.overflowMenu) {
        sec.setOverflowMenuAccessory(accessory.overflowMenu);
      } else if (accessory.thumbnail) {
        if (
          typeof accessory.thumbnail === "string" ||
          accessory.thumbnail instanceof ThumbnailBuilder
        ) {
          sec.setAccessory(accessory.thumbnail);
        } else {
          sec.thumbnail(accessory.thumbnail.url, {
            description: accessory.thumbnail.description,
            spoiler: accessory.thumbnail.spoiler,
          });
        }
      }
    }

    return this.addComponents(sec);
  }

  /**
   * Appends a `Collapsible` accordion block directly to the Container.
   * Pass a `CollapsibleBuilder`, a builder callback `(c) => c.item(...)`, or one or more collapsible items!
   */
  public collapsible(
    builder: CollapsibleBuilder | CollapsiblePayload
  ): this;
  public collapsible(
    callback: (builder: CollapsibleBuilder) => CollapsibleBuilder
  ): this;
  public collapsible(
    first: CollapsibleItemResolvable,
    ...rest: CollapsibleItemResolvable[]
  ): this;
  public collapsible(
    first:
      | CollapsibleBuilder
      | CollapsiblePayload
      | ((builder: CollapsibleBuilder) => CollapsibleBuilder)
      | CollapsibleItemResolvable,
    ...rest: CollapsibleItemResolvable[]
  ): this {
    if (first instanceof CollapsibleBuilder) {
      return this.addComponents(first);
    }
    if (typeof first === "object" && first !== null && "type" in first && first.type === ComponentKind.Collapsible) {
      return this.addComponents(new CollapsibleBuilder(first));
    }
    if (typeof first === "function" && rest.length === 0) {
      const result = (first as (b: CollapsibleBuilder) => unknown)(new CollapsibleBuilder());
      if (result instanceof CollapsibleBuilder) {
        return this.addComponents(result);
      }
    }
    return this.addComponents(
      new CollapsibleBuilder().addItems(first as CollapsibleItemResolvable, ...rest)
    );
  }

  /**
   * Wraps an `OverflowMenu` in an `ActionRow` and adds it to the Container.
   */
  public overflowMenu(
    menuOrCallback:
      | OverflowMenuBuilder
      | OverflowMenuPayload
      | ((builder: OverflowMenuBuilder) => OverflowMenuBuilder)
      | readonly OverflowMenuGroupResolvable[]
  ): this {
    let menu: OverflowMenuBuilder;
    if (typeof menuOrCallback === "function") {
      menu = menuOrCallback(new OverflowMenuBuilder());
    } else if (menuOrCallback instanceof OverflowMenuBuilder) {
      menu = menuOrCallback;
    } else if (Array.isArray(menuOrCallback)) {
      menu = new OverflowMenuBuilder().addGroups(menuOrCallback);
    } else {
      menu = new OverflowMenuBuilder(menuOrCallback as OverflowMenuPayload);
    }
    return this.addComponents(new ActionRowBuilder().addComponents(menu));
  }

  public actionRow(
    ...items: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    return this.addComponents(new ActionRowBuilder().addComponents(...items));
  }

  public row(
    ...items: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    return this.actionRow(...items);
  }

  public buttons(...buttons: (ButtonBuilder | readonly ButtonBuilder[])[]): this {
    const flat = normalizeRestOrArray(buttons);
    if (flat.length === 0) {
      throw new BuilderError(
        ErrorCode.MissingRequired,
        "ContainerBuilder",
        "buttons() requires at least 1 ButtonBuilder."
      );
    }
    for (let i = 0; i < flat.length; i += Limits.ActionRow.MaxButtons) {
      const chunk = flat.slice(i, i + Limits.ActionRow.MaxButtons);
      this.addComponents(new ActionRowBuilder().addComponents(...chunk));
    }
    return this;
  }

  public select(menu: AnySelectBuilder): this {
    return this.addComponents(new ActionRowBuilder().addComponents(menu));
  }

  public dropdown(menu: AnySelectBuilder): this {
    return this.select(menu);
  }

  public stringSelect(
    customId: string,
    options: readonly StringSelectOptionResolvable[],
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
    }
  ): this {
    const menu = new StringSelectBuilder(customId).addOptions(...options);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    return this.select(menu);
  }

  public userSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultUsers?: readonly string[];
    }
  ): this {
    const menu = new UserSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultUsers?.length) menu.defaultUsers(...config.defaultUsers);
    return this.select(menu);
  }

  public roleSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultRoles?: readonly string[];
    }
  ): this {
    const menu = new RoleSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultRoles?.length) menu.defaultRoles(...config.defaultRoles);
    return this.select(menu);
  }

  public mentionableSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      defaultUsers?: readonly string[];
      defaultRoles?: readonly string[];
    }
  ): this {
    const menu = new MentionableSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.defaultUsers?.length) menu.defaultUsers(...config.defaultUsers);
    if (config?.defaultRoles?.length) menu.defaultRoles(...config.defaultRoles);
    return this.select(menu);
  }

  public channelSelect(
    customId: string,
    config?: {
      placeholder?: string;
      minValues?: number;
      maxValues?: number;
      disabled?: boolean;
      channelTypes?: readonly number[];
      defaultChannels?: readonly string[];
    }
  ): this {
    const menu = new ChannelSelectBuilder(customId);
    if (config?.placeholder !== undefined) menu.placeholder(config.placeholder);
    if (config?.minValues !== undefined) menu.minValues(config.minValues);
    if (config?.maxValues !== undefined) menu.maxValues(config.maxValues);
    if (config?.disabled !== undefined) menu.disabled(config.disabled);
    if (config?.channelTypes?.length) menu.channelTypes(...config.channelTypes);
    if (config?.defaultChannels?.length) {
      menu.defaultChannels(...config.defaultChannels);
    }
    return this.select(menu);
  }

  public gallery(
    ...items: (MediaGalleryBuilder | MediaGalleryItemResolvable)[]
  ): this {
    if (items.length === 1 && items[0] instanceof MediaGalleryBuilder) {
      return this.addComponents(items[0]);
    }
    return this.addComponents(
      new MediaGalleryBuilder().addItems(
        ...(items as MediaGalleryItemResolvable[])
      )
    );
  }

  public mediaGallery(
    ...items: (MediaGalleryBuilder | MediaGalleryItemResolvable)[]
  ): this {
    return this.gallery(...items);
  }

  public image(
    url: string,
    options?: { description?: string; spoiler?: boolean }
  ): this {
    return this.gallery({
      url,
      description: options?.description,
      spoiler: options?.spoiler,
    });
  }

  public file(
    urlOrBuilder: string | FileBuilder,
    options?: { spoiler?: boolean }
  ): this {
    if (urlOrBuilder instanceof FileBuilder) {
      const cloned = urlOrBuilder.clone();
      if (options?.spoiler !== undefined) cloned.spoiler(options.spoiler);
      return this.addComponents(cloned);
    }
    const fb = new FileBuilder(urlOrBuilder);
    if (options?.spoiler !== undefined) fb.spoiler(options.spoiler);
    return this.addComponents(fb);
  }

  public when(condition: boolean, callback: (container: this) => unknown): this {
    if (condition) {
      callback(this);
    }
    return this;
  }

  // --- Discord.js Direct Payload Helpers ---

  public toReply(options?: V2ReplyOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  public toUpdate(options?: V2MessageOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  public toMessage(options?: V2MessageOptions): V2MessagePayload {
    return createV2Message(this, options);
  }

  // --- Cloning & Serialization ---

  public clone(): this {
    const cloned = new ContainerBuilder(deepClone(this.data));
    cloned._components = this._components.map((c) => c.clone());
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ContainerPayload> {
    if (validationOverride) {
      assertRequired(
        this._components.length > 0 ? true : undefined,
        "ContainerBuilder",
        "components"
      );
      assertMaxItems(
        this._components,
        Limits.Container.MaxChildren,
        "ContainerBuilder",
        "components"
      );
    }

    const payload: ContainerPayload = {
      type: ComponentKind.Container,
      components: this._components.map(
        (c) => c.toJSON(validationOverride) as AnyComponentPayload
      ),
      ...(this.data.accent_color !== undefined && {
        accent_color: this.data.accent_color,
      }),
      ...(this.data.spoiler !== undefined && { spoiler: this.data.spoiler }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };

    if (validationOverride) {
      for (const c of payload.components) {
        if (c.type === ComponentKind.Section) {
          if (!Array.isArray(c.components)) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ContainerBuilder",
              "Invalid Section: missing components array."
            );
          }
          if (
            c.accessory &&
            c.accessory.type === ComponentKind.Thumbnail &&
            !c.accessory.media?.url
          ) {
            throw new BuilderError(
              ErrorCode.InvalidConfiguration,
              "ContainerBuilder",
              "Invalid Section accessory: missing media.url."
            );
          }
        }
      }
    }

    emitDebug(
      "ContainerBuilder",
      `Serialized container (${payload.components.length} child component(s), accent=${payload.accent_color ?? "none"})`
    );

    return payload;
  }
}
