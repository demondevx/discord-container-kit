import { MediaGalleryItemPayload, UnfurledMediaItem } from "../types/index.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, assertUrl, Limits } from "../validation/index.js";

/**
 * Builder for an individual item inside a Media Gallery.
 * Note: Does not extend BaseBuilder because it is not a standalone component type.
 */
export class MediaGalleryItemBuilder {
  public readonly data: Partial<MediaGalleryItemPayload>;

  constructor(data?: Partial<MediaGalleryItemPayload> | string) {
    if (typeof data === "string") {
      assertUrl(data, "MediaGalleryItemBuilder", "url");
      this.data = { media: { url: data } };
    } else {
      this.data = { ...data };
    }
  }

  public setMediaUrl(url: string): this {
    assertUrl(url, "MediaGalleryItemBuilder", "url");
    this.data.media = { ...this.data.media, url };
    return this;
  }

  /** Alias matching discord.js `.setURL(...)`. */
  public setURL(url: string): this {
    return this.setMediaUrl(url);
  }

  /** Alias matching discord.js `.setMedia({ url })`. */
  public setMedia(media: UnfurledMediaItem): this {
    assertUrl(media.url, "MediaGalleryItemBuilder", "url");
    this.data.media = deepClone(media);
    return this;
  }

  public url(url: string): this {
    return this.setMediaUrl(url);
  }

  public setDescription(description: string): this {
    assertStringLength(
      description,
      Limits.Media.MaxDescriptionLength,
      "MediaGalleryItemBuilder",
      "description"
    );
    this.data.description = description;
    return this;
  }

  public description(description: string): this {
    return this.setDescription(description);
  }

  /** Removes the description / alt text. */
  public clearDescription(): this {
    delete this.data.description;
    return this;
  }

  public setSpoiler(spoiler: boolean): this {
    this.data.spoiler = spoiler;
    return this;
  }

  public spoiler(spoiler: boolean = true): this {
    return this.setSpoiler(spoiler);
  }

  public clone(): this {
    return new MediaGalleryItemBuilder(deepClone(this.data)) as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<MediaGalleryItemPayload> {
    if (validationOverride) {
      assertRequired(this.data.media?.url, "MediaGalleryItemBuilder", "media.url");
    }

    return {
      media: this.data.media ? deepClone(this.data.media) : { url: "" },
      ...(this.data.description !== undefined && { description: this.data.description }),
      ...(this.data.spoiler !== undefined && { spoiler: this.data.spoiler }),
    };
  }
}
