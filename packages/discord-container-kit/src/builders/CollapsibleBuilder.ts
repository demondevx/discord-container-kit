import {
  CollapsibleItemPayload,
  CollapsiblePayload,
  ComponentKind,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertMaxItems, assertRequired, Limits } from "../validation/index.js";
import { CollapsibleItemBuilder } from "./CollapsibleItemBuilder.js";

export type CollapsibleItemResolvable =
  | CollapsibleItemBuilder
  | CollapsibleItemPayload
  | ((builder: CollapsibleItemBuilder) => CollapsibleItemBuilder);

function resolveCollapsibleItem(input: CollapsibleItemResolvable): CollapsibleItemBuilder {
  if (typeof input === "function") {
    return input(new CollapsibleItemBuilder()).clone();
  }
  if (input instanceof CollapsibleItemBuilder) {
    return input.clone();
  }
  return new CollapsibleItemBuilder(input);
}

/**
 * Builder for Collapsible accordion components (Type 24 — discord.js 14.29.0 preview).
 * Groups 1 to 10 expandable items inside a Container or top-level V2 message.
 *
 * @example
 * ```ts
 * const faq = new Collapsible()
 *   .item("How do I get verified?", "React in #rules or click the verify button.", {
 *     description: "Server verification steps",
 *     expanded: true,
 *   })
 *   .item("Bot Commands", (item) =>
 *     item.text("Use `/help` to browse every command.")
 *   );
 * ```
 */
export class CollapsibleBuilder extends BaseBuilder<CollapsiblePayload> {
  private _items: CollapsibleItemBuilder[] = [];

  constructor(data?: Partial<CollapsiblePayload>) {
    super({ type: ComponentKind.Collapsible, ...data });

    if (data?.items) {
      this._items = data.items.map((item) => new CollapsibleItemBuilder(item));
    }
  }

  /** Readonly view of collapsible items currently in this builder. */
  public get items(): readonly CollapsibleItemBuilder[] {
    return this._items;
  }

  public addItems(
    ...items: (CollapsibleItemResolvable | readonly CollapsibleItemResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(items);
    this._items.push(...flat.map(resolveCollapsibleItem));
    assertMaxItems(this._items, Limits.Collapsible.MaxItems, "CollapsibleBuilder", "items");
    return this;
  }

  public add(
    ...items: (CollapsibleItemResolvable | readonly CollapsibleItemResolvable[])[]
  ): this {
    return this.addItems(...items);
  }

  /**
   * Fluent shorthand to append a collapsible item from a label + content string or builder callback.
   */
  public item(
    label: string,
    contentOrCallback:
      | string
      | ((builder: CollapsibleItemBuilder) => CollapsibleItemBuilder),
    options?: { description?: string; expanded?: boolean }
  ): this {
    const entry = new CollapsibleItemBuilder(label);
    if (options?.description !== undefined) entry.setDescription(options.description);
    if (options?.expanded !== undefined) entry.setExpanded(options.expanded);

    if (typeof contentOrCallback === "string") {
      entry.text(contentOrCallback);
      return this.addItems(entry);
    }

    return this.addItems(contentOrCallback(entry));
  }

  /** Removes, replaces, or inserts collapsible items at a specific index. */
  public spliceItems(
    index: number,
    deleteCount: number,
    ...items: (CollapsibleItemResolvable | readonly CollapsibleItemResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(items).map(resolveCollapsibleItem);
    this._items.splice(index, deleteCount, ...resolved);
    assertMaxItems(this._items, Limits.Collapsible.MaxItems, "CollapsibleBuilder", "items");
    return this;
  }

  public clearItems(): this {
    this._items = [];
    return this;
  }

  public clear(): this {
    return this.clearItems();
  }

  public clone(): this {
    const cloned = new CollapsibleBuilder(deepClone(this.data));
    cloned._items = this._items.map((item) => item.clone());
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<CollapsiblePayload> {
    if (validationOverride) {
      assertRequired(
        this._items.length > 0 ? true : undefined,
        "CollapsibleBuilder",
        "items"
      );
      assertMaxItems(this._items, Limits.Collapsible.MaxItems, "CollapsibleBuilder", "items");
    }

    return {
      type: ComponentKind.Collapsible,
      items: this._items.map((item) => item.toJSON(validationOverride)),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
