import {
  EmojiResolvable,
  MenuActionItemPayload,
  MenuActionItemVariant,
  OverflowMenuGroupPayload,
} from "../types/index.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";
import {
  DangerMenuActionItemBuilder,
  DefaultMenuActionItemBuilder,
  LinkMenuActionItemBuilder,
  MenuActionItemBuilder,
} from "./MenuActionItemBuilder.js";

export type MenuActionItemResolvable =
  | MenuActionItemBuilder
  | MenuActionItemPayload
  | ((builder: MenuActionItemBuilder) => MenuActionItemBuilder);

function resolveMenuActionItem(input: MenuActionItemResolvable): MenuActionItemBuilder {
  if (typeof input === "function") {
    return input(new MenuActionItemBuilder()).clone();
  }
  if (input instanceof MenuActionItemBuilder) {
    return input.clone();
  }
  if (input.style === MenuActionItemVariant.Danger) {
    return new DangerMenuActionItemBuilder(input);
  }
  if (input.style === MenuActionItemVariant.Link) {
    return new LinkMenuActionItemBuilder(input);
  }
  return new DefaultMenuActionItemBuilder(input);
}

/**
 * Builder for an action group inside an `OverflowMenuBuilder`.
 * Groups related menu action items under an optional header label.
 */
export class OverflowMenuGroupBuilder {
  public readonly data: Partial<OverflowMenuGroupPayload>;
  private _components: MenuActionItemBuilder[] = [];

  constructor(data?: Partial<OverflowMenuGroupPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(
        data,
        Limits.OverflowMenu.MaxGroupLabelLength,
        "OverflowMenuGroupBuilder",
        "label"
      );
      this.data = { label: data };
    } else {
      this.data = { ...data };
      if (data?.components) {
        this._components = data.components.map(resolveMenuActionItem);
      }
    }
  }

  /** Readonly view of action items currently in this group. */
  public get components(): readonly MenuActionItemBuilder[] {
    return this._components;
  }

  public setLabel(label: string): this {
    assertStringLength(
      label,
      Limits.OverflowMenu.MaxGroupLabelLength,
      "OverflowMenuGroupBuilder",
      "label"
    );
    this.data.label = label;
    return this;
  }

  public label(label: string): this {
    return this.setLabel(label);
  }

  public clearLabel(): this {
    delete this.data.label;
    return this;
  }

  public addComponents(
    ...input: (MenuActionItemResolvable | readonly MenuActionItemResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(input);
    this._components.push(...flat.map(resolveMenuActionItem));
    assertMaxItems(
      this._components,
      Limits.OverflowMenu.MaxItemsPerGroup,
      "OverflowMenuGroupBuilder",
      "components"
    );
    return this;
  }

  public add(
    ...input: (MenuActionItemResolvable | readonly MenuActionItemResolvable[])[]
  ): this {
    return this.addComponents(...input);
  }

  public addDefaultMenuActionItemComponents(
    ...input: (
      | DefaultMenuActionItemBuilder
      | MenuActionItemPayload
      | ((builder: DefaultMenuActionItemBuilder) => DefaultMenuActionItemBuilder)
      | readonly (
          | DefaultMenuActionItemBuilder
          | MenuActionItemPayload
          | ((builder: DefaultMenuActionItemBuilder) => DefaultMenuActionItemBuilder)
        )[]
    )[]
  ): this {
    const flat = normalizeRestOrArray(input);
    const items = flat.map((entry) => {
      if (typeof entry === "function") return entry(new DefaultMenuActionItemBuilder());
      if (entry instanceof MenuActionItemBuilder) return entry;
      return new DefaultMenuActionItemBuilder(entry);
    });
    return this.addComponents(...items);
  }

  public addDangerMenuActionItemComponents(
    ...input: (
      | DangerMenuActionItemBuilder
      | MenuActionItemPayload
      | ((builder: DangerMenuActionItemBuilder) => DangerMenuActionItemBuilder)
      | readonly (
          | DangerMenuActionItemBuilder
          | MenuActionItemPayload
          | ((builder: DangerMenuActionItemBuilder) => DangerMenuActionItemBuilder)
        )[]
    )[]
  ): this {
    const flat = normalizeRestOrArray(input);
    const items = flat.map((entry) => {
      if (typeof entry === "function") return entry(new DangerMenuActionItemBuilder());
      if (entry instanceof MenuActionItemBuilder) return entry;
      return new DangerMenuActionItemBuilder(entry);
    });
    return this.addComponents(...items);
  }

  public addLinkMenuActionItemComponents(
    ...input: (
      | LinkMenuActionItemBuilder
      | MenuActionItemPayload
      | ((builder: LinkMenuActionItemBuilder) => LinkMenuActionItemBuilder)
      | readonly (
          | LinkMenuActionItemBuilder
          | MenuActionItemPayload
          | ((builder: LinkMenuActionItemBuilder) => LinkMenuActionItemBuilder)
        )[]
    )[]
  ): this {
    const flat = normalizeRestOrArray(input);
    const items = flat.map((entry) => {
      if (typeof entry === "function") return entry(new LinkMenuActionItemBuilder());
      if (entry instanceof MenuActionItemBuilder) return entry;
      return new LinkMenuActionItemBuilder(entry);
    });
    return this.addComponents(...items);
  }

  /** Fluent shorthand for adding a standard clickable action item. */
  public item(
    customId: string,
    label: string,
    options?: { description?: string; emoji?: EmojiResolvable; disabled?: boolean }
  ): this {
    const built = MenuActionItemBuilder.default(customId, label, options?.emoji);
    if (options?.description !== undefined) built.setDescription(options.description);
    if (options?.disabled !== undefined) built.setDisabled(options.disabled);
    return this.addComponents(built);
  }

  /** Fluent shorthand for adding a red Danger action item. */
  public danger(
    customId: string,
    label: string,
    options?: { description?: string; emoji?: EmojiResolvable; disabled?: boolean }
  ): this {
    const built = MenuActionItemBuilder.danger(customId, label, options?.emoji);
    if (options?.description !== undefined) built.setDescription(options.description);
    if (options?.disabled !== undefined) built.setDisabled(options.disabled);
    return this.addComponents(built);
  }

  /** Fluent shorthand for adding an external Link action item. */
  public link(
    url: string,
    label: string,
    options?: { description?: string; emoji?: EmojiResolvable; disabled?: boolean }
  ): this {
    const built = MenuActionItemBuilder.link(url, label, options?.emoji);
    if (options?.description !== undefined) built.setDescription(options.description);
    if (options?.disabled !== undefined) built.setDisabled(options.disabled);
    return this.addComponents(built);
  }

  /** Removes, replaces, or inserts action items at a specific index. */
  public spliceComponents(
    index: number,
    deleteCount: number,
    ...components: (MenuActionItemResolvable | readonly MenuActionItemResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(components).map(resolveMenuActionItem);
    this._components.splice(index, deleteCount, ...resolved);
    assertMaxItems(
      this._components,
      Limits.OverflowMenu.MaxItemsPerGroup,
      "OverflowMenuGroupBuilder",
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

  public clone(): OverflowMenuGroupBuilder {
    const cloned = new OverflowMenuGroupBuilder(deepClone(this.data));
    cloned._components = this._components.map((c) => c.clone());
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<OverflowMenuGroupPayload> {
    if (validationOverride) {
      assertRequired(
        this._components.length > 0 ? true : undefined,
        "OverflowMenuGroupBuilder",
        "components"
      );
      assertMaxItems(
        this._components,
        Limits.OverflowMenu.MaxItemsPerGroup,
        "OverflowMenuGroupBuilder",
        "components"
      );
    }

    return {
      ...(this.data.label !== undefined && { label: this.data.label }),
      components: this._components.map((c) => c.toJSON(validationOverride)),
    };
  }
}
