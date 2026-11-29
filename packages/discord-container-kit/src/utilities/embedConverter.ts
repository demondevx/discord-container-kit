import { BuilderError, ErrorCode } from "../errors/index.js";
import { EmbedLike } from "../types/index.js";
import { MediaGalleryBuilder } from "../builders/MediaGalleryBuilder.js";
import { SectionBuilder } from "../builders/SectionBuilder.js";
import { SeparatorBuilder } from "../builders/SeparatorBuilder.js";
import { TextDisplayBuilder } from "../builders/TextDisplayBuilder.js";
import type { ContainerBuilder, ContainerChildBuilder } from "../builders/ContainerBuilder.js";

export interface JSONEncodableEmbed {
  toJSON(): EmbedLike;
}

/**
 * Converts a legacy Discord `EmbedBuilder` (or raw API Embed object) into a modern
 * Components V2 `ContainerBuilder`, automatically preserving accent color, author,
 * title/URL, description, thumbnail, fields, banner image, and footer/timestamp
 * while staying within Discord's 10-child Container limit.
 */
export function convertEmbedToContainer(
  embedInput: EmbedLike | JSONEncodableEmbed,
  createContainer: () => ContainerBuilder
): ContainerBuilder {
  const raw: EmbedLike =
    typeof (embedInput as JSONEncodableEmbed)?.toJSON === "function"
      ? (embedInput as JSONEncodableEmbed).toJSON()
      : (embedInput as EmbedLike);

  if (!raw || typeof raw !== "object") {
    throw new BuilderError(
      ErrorCode.InvalidValue,
      "ContainerBuilder.fromEmbed",
      "Expected a valid Discord Embed object or EmbedBuilder instance."
    );
  }

  const container = createContainer();

  if (typeof raw.color === "number") {
    container.accent(raw.color);
  }

  const headerLines: string[] = [];
  if (raw.author?.name) {
    const authorText = raw.author.url
      ? `[${raw.author.name}](${raw.author.url})`
      : raw.author.name;
    headerLines.push(`-# ${authorText}`);
  }
  if (raw.title) {
    const titleText = raw.url ? `[${raw.title}](${raw.url})` : raw.title;
    headerLines.push(`## ${titleText}`);
  }
  if (raw.description) {
    headerLines.push(raw.description);
  }

  const children: ContainerChildBuilder[] = [];

  if (raw.thumbnail?.url) {
    const section = new SectionBuilder()
      .add(headerLines.length > 0 ? headerLines.join("\n") : "\u200b")
      .thumbnail(raw.thumbnail.url);
    children.push(section);
  } else if (headerLines.length > 0) {
    children.push(new TextDisplayBuilder(headerLines.join("\n")));
  }

  if (Array.isArray(raw.fields) && raw.fields.length > 0) {
    if (children.length > 0) {
      children.push(SeparatorBuilder.small());
    }
    const fieldBlocks = raw.fields.map(
      (f) => `**${f.name}**\n${f.value}`
    );
    children.push(new TextDisplayBuilder(fieldBlocks.join("\n\n")));
  }

  if (raw.image?.url) {
    children.push(new MediaGalleryBuilder().add(raw.image.url));
  }

  const footerParts: string[] = [];
  if (raw.footer?.text) {
    footerParts.push(raw.footer.text);
  }
  if (raw.timestamp) {
    const date = raw.timestamp instanceof Date ? raw.timestamp : new Date(raw.timestamp);
    if (!Number.isNaN(date.getTime())) {
      const unix = Math.floor(date.getTime() / 1000);
      footerParts.push(`<t:${unix}:R>`);
    }
  }

  if (footerParts.length > 0) {
    if (children.length > 0 && children.length <= 8) {
      children.push(SeparatorBuilder.small());
    }
    children.push(new TextDisplayBuilder(`-# ${footerParts.join(" • ")}`));
  }

  if (children.length === 0) {
    throw new BuilderError(
      ErrorCode.MissingRequired,
      "ContainerBuilder.fromEmbed",
      "Cannot convert an empty Embed with no text, fields, or images."
    );
  }

  container.addComponents(...children);
  return container;
}
