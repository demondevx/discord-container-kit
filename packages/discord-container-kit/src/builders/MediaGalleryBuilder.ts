import { ComponentKind, MediaGalleryItemPayload, MediaGalleryPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertMaxItems, assertRequired, Limits } from "../validation/index.js";
import { MediaGalleryItemBuilder } from "./MediaGalleryItemBuilder.js";

export interface MediaGalleryItemShorthand {
  url: string;
  description?: string;
  spoiler?: boolean;
}

export type MediaGalleryItemResolvable =
  | MediaGalleryItemBuilder
  | MediaGalleryItemPayload
  | string
  | MediaGalleryItemShorthand
  | ((builder: MediaGalleryItemBuilder) => MediaGalleryItemBuilder);

function resolveGalleryItem(item: MediaGalleryItemResolvable): MediaGalleryItemBuilder {
  if (typeof item === "function") {
    return item(new MediaGalleryItemBuilder()).clone();
  }
  if (item instanceof MediaGalleryItemBuilder) {
    return item.clone();
  }
  if (typeof item === "string") {
    return new MediaGalleryItemBuilder(item);
  }
  if ("media" in item) {
    return new MediaGalleryItemBuilder(item);
  }
  const builder = new MediaGalleryItemBuilder(item.url);
  if (item.description !== undefined) builder.description(item.description);
  if (item.spoiler !== undefined) builder.spoiler(item.spoiler);
  return builder;
}

/**
 * Builder for Media Gallery components (Type 12).
 * Displays 1 to 10 images or videos in a responsive Discord gallery grid.
 */
export class MediaGalleryBuilder extends BaseBuilder<MediaGalleryPayload> {
  private _items: MediaGalleryItemBuilder[] = [];

  constructor(data?: Partial<MediaGalleryPayload>) {
    super({ type: ComponentKind.MediaGallery, ...data });

    if (data?.items) {
      this._items = data.items.map((item) => new MediaGalleryItemBuilder(item));
    }
  }

  /** Readonly view of items currently in this gallery. */
  public get items(): readonly MediaGalleryItemBuilder[] {
    return this._items;
  }

  /**
   * Adds 1-10 items to the media gallery (accepts URLs, shorthands, raw payloads, callbacks, builders, or arrays).
   */
  public addItems(
    ...items: (MediaGalleryItemResolvable | readonly MediaGalleryItemResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(items);
    this._items.push(...flat.map(resolveGalleryItem));
    assertMaxItems(this._items, Limits.MediaGallery.MaxItems, "MediaGalleryBuilder", "items");
    return this;
  }

  /** Alias for `addItems` */
  public add(
    ...items: (MediaGalleryItemResolvable | readonly MediaGalleryItemResolvable[])[]
  ): this {
    return this.addItems(...items);
  }

  /**
   * Removes, replaces, or inserts gallery items at a specific index.
   */
  public spliceItems(
    index: number,
    deleteCount: number,
    ...items: (MediaGalleryItemResolvable | readonly MediaGalleryItemResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(items).map(resolveGalleryItem);
    this._items.splice(index, deleteCount, ...resolved);
    assertMaxItems(this._items, Limits.MediaGallery.MaxItems, "MediaGalleryBuilder", "items");
    return this;
  }

  /**
   * Clears all items from the gallery.
   */
  public clearItems(): this {
    this._items = [];
    return this;
  }

  /** Alias for `clearItems` */
  public clear(): this {
    return this.clearItems();
  }

  public clone(): this {
    const cloned = new MediaGalleryBuilder(deepClone(this.data));
    cloned._items = this._items.map((item) => item.clone());
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<MediaGalleryPayload> {
    if (validationOverride) {
      assertRequired(
        this._items.length > 0 ? true : undefined,
        "MediaGalleryBuilder",
        "items"
      );
      assertMaxItems(this._items, Limits.MediaGallery.MaxItems, "MediaGalleryBuilder", "items");
    }

    return {
      type: ComponentKind.MediaGallery,
      items: this._items.map((item) => item.toJSON(validationOverride)),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
