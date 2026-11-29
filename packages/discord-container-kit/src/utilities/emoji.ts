import { BuilderError, ErrorCode } from "../errors/index.js";
import { EmojiResolvable, PartialEmoji } from "../types/index.js";

const CUSTOM_EMOJI_BRACKET_RE = /^<(a)?:([a-zA-Z0-9_]{1,64}):(\d{15,22})>$/;
const CUSTOM_EMOJI_SHORTHAND_RE = /^(?:(a):)?([a-zA-Z0-9_]{1,64}):(\d{15,22})$/;
const SNOWFLAKE_RE = /^\d{15,22}$/;

/**
 * Parses an emoji input into Discord's `PartialEmoji` object format.
 *
 * Accepts:
 * - Unicode emojis: `"🔥"`, `"✅"`, `"👋"`
 * - Custom Discord emojis: `"<:verified:123456789012345678>"`
 * - Animated Discord emojis: `"<a:party:123456789012345678>"`
 * - Shorthand format: `"verified:123456789012345678"` or `"a:party:123456789012345678"`
 * - Raw emoji snowflake ID: `"123456789012345678"`
 * - `PartialEmoji` object: `{ id, name, animated }`
 */
export function parseEmoji(
  emoji: EmojiResolvable,
  builderName: string = "EmojiParser"
): PartialEmoji {
  if (typeof emoji === "string") {
    const trimmed = emoji.trim();
    if (!trimmed) {
      throw new BuilderError(
        ErrorCode.InvalidValue,
        builderName,
        "Emoji string cannot be empty."
      );
    }

    const bracketMatch = CUSTOM_EMOJI_BRACKET_RE.exec(trimmed);
    if (bracketMatch) {
      const [, animatedFlag, name, id] = bracketMatch;
      return {
        id,
        name,
        ...(animatedFlag === "a" ? { animated: true } : {}),
      };
    }

    const shorthandMatch = CUSTOM_EMOJI_SHORTHAND_RE.exec(trimmed);
    if (shorthandMatch) {
      const [, animatedFlag, name, id] = shorthandMatch;
      return {
        id,
        name,
        ...(animatedFlag === "a" ? { animated: true } : {}),
      };
    }

    if (SNOWFLAKE_RE.test(trimmed)) {
      return { id: trimmed };
    }

    return { name: trimmed };
  }

  if (emoji && typeof emoji === "object") {
    if (!emoji.id && !emoji.name) {
      throw new BuilderError(
        ErrorCode.InvalidValue,
        builderName,
        "Emoji object must include at least `name` or `id`."
      );
    }
    return {
      ...(emoji.id !== undefined && { id: emoji.id }),
      ...(emoji.name !== undefined && { name: emoji.name }),
      ...(emoji.animated !== undefined && { animated: emoji.animated }),
    };
  }

  throw new BuilderError(
    ErrorCode.InvalidValue,
    builderName,
    "Invalid emoji input. Expected an emoji string or { id, name, animated } object."
  );
}
