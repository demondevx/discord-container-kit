import { ComponentKind, ThumbnailPayload, UnfurledMediaItem } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, assertUrl, Limits } from "../validation/index.js";

/**
 * Builder for Thumbnail components (Type 11).
 * Valid as an accessory within a `SectionBuilder`.
 */
export class ThumbnailBuilder extends BaseBuilder<ThumbnailPayload> {
  constructor(data?: Partial<ThumbnailPayload> | string) {
    if (typeof data === "string") {
      assertUrl(data, "ThumbnailBuilder", "url");
      super({ type: ComponentKind.Thumbnail, media: { url: data } });
    } else {
      super({ type: ComponentKind.Thumbnail, ...data });
    }
  }

  /**
   * Sets the media URL (`https://...` or `attachment://...`).
   */
  public setMediaUrl(url: string): this {
    assertUrl(url, "ThumbnailBuilder", "url");
    this.data.media = { ...this.data.media, url };
    return this;
  }

  /** Alias matching discord.js `.setURL(...)`. */
  public setURL(url: string): this {
    return this.setMediaUrl(url);
  }

  /** Alias matching discord.js `.setMedia({ url })`. */
  public setMedia(media: UnfurledMediaItem): this {
    assertUrl(media.url, "ThumbnailBuilder", "url");
    this.data.media = deepClone(media);
    return this;
  }

  /** Alias for `setMediaUrl` */
  public url(url: string): this {
    return this.setMediaUrl(url);
  }

  /**
   * Sets the image description (alt text).
   */
  public setDescription(description: string): this {
    assertStringLength(
      description,
      Limits.Media.MaxDescriptionLength,
      "ThumbnailBuilder",
      "description"
    );
    this.data.description = description;
    return this;
  }

  /** Alias for `setDescription` */
  public description(description: string): this {
    return this.setDescription(description);
  }

  /** Removes the description / alt text. */
  public clearDescription(): this {
    delete this.data.description;
    return this;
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
    return new ThumbnailBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ThumbnailPayload> {
    if (validationOverride) {
      assertRequired(this.data.media?.url, "ThumbnailBuilder", "media.url");
    }

    const payload: ThumbnailPayload = {
      type: ComponentKind.Thumbnail,
      media: this.data.media ? deepClone(this.data.media) : { url: "" },
      spoiler: this.data.spoiler ?? false,
      ...(this.data.description && this.data.description.length > 0
        ? { description: this.data.description }
        : {}),
      ...(this.data.id !== undefined ? { id: this.data.id } : {}),
    };

    return payload;
  }
}
