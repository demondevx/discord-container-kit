import { BuilderError, ErrorCode } from "../errors/index.js";
import { Limits } from "../validation/index.js";

export const NamedColors = {
  default: 0x000000,
  white: 0xffffff,
  aqua: 0x1abc9c,
  green: 0x57f287,
  blue: 0x3498db,
  yellow: 0xfee75c,
  purple: 0x9b59b6,
  fuchsia: 0xeb459e,
  gold: 0xf1c40f,
  orange: 0xe67e22,
  red: 0xed4245,
  grey: 0x95a5a6,
  gray: 0x95a5a6,
  navy: 0x34495e,
  darkaqua: 0x11806a,
  darkgreen: 0x1f8b4c,
  darkblue: 0x206694,
  darkpurple: 0x71368a,
  darkgold: 0xc27c0e,
  darkorange: 0xa84300,
  darkred: 0x992d22,
  darkgrey: 0x979c9f,
  darkgray: 0x979c9f,
  darkergrey: 0x7f8c8d,
  darkergray: 0x7f8c8d,
  lightgrey: 0xbcc0c0,
  lightgray: 0xbcc0c0,
  darknavy: 0x2c3e50,
  blurple: 0x5865f2,
  greyple: 0x99aab5,
  grayple: 0x99aab5,
  darkbutnotblack: 0x2c2f33,
  notquiteblack: 0x23272a,
  luminousvividpink: 0xe91e63,
  darkvividpink: 0xad1457,
  black: 0x000000,
  pink: 0xffc0cb,
  cyan: 0x00ffff,
  magenta: 0xff00ff,
  lime: 0x00ff00,
  maroon: 0x800000,
  olive: 0x808000,
  teal: 0x008080,
  silver: 0xc0c0c0,
  indigo: 0x4b0082,
  violet: 0x8b5cf6,
  crimson: 0xdc143c,
  coral: 0xff7f50,
  salmon: 0xfa8072,
  turquoise: 0x40e0d0,
  skyblue: 0x38bdf8,
  lavender: 0xe6e6fa,
  amber: 0xf59e0b,
  emerald: 0x10b981,
  rose: 0xf43f5e,
  slate: 0x64748b,
} as const;

export type ColorName = keyof typeof NamedColors;

/**
 * Accepted color formats:
 * - Named colors (`"blurple"`, `"red"`, `"emerald"`, `"random"`, etc.)
 * - Hex strings (`"#5865F2"`, `"5865F2"`, `"0x5865F2"`)
 * - 24-bit RGB integer (`0x5865F2`)
 * - RGB tuple (`[88, 101, 242]`)
 */
export type ColorResolvable =
  | ColorName
  | "random"
  | "Random"
  | `#${string}`
  | (string & {})
  | number
  | readonly [number, number, number];

/**
 * Parses a color input into Discord's expected 24-bit RGB integer format (`0x000000` - `0xFFFFFF`).
 */
export function parseColor(color: ColorResolvable, builderName: string): number {
  let parsed: number;

  if (Array.isArray(color)) {
    if (color.length !== 3) {
      throw new BuilderError(
        ErrorCode.InvalidColor,
        builderName,
        `Invalid RGB tuple length: expected [r, g, b], got ${color.length} items.`
      );
    }
    const [r, g, b] = color;
    for (const [idx, ch] of [r, g, b].entries()) {
      if (!Number.isInteger(ch) || ch < 0 || ch > 255) {
        throw new BuilderError(
          ErrorCode.InvalidColor,
          builderName,
          `Invalid RGB channel at index ${idx}: ${ch} (must be integer 0-255).`
        );
      }
    }
    return (r << 16) + (g << 8) + b;
  }

  if (typeof color === "string") {
    const trimmed = color.trim();
    const lowerColor = trimmed.toLowerCase().replace(/[\s_-]+/g, "");

    if (lowerColor === "random") {
      return Math.floor(Math.random() * (Limits.Color.Max + 1));
    }

    if (lowerColor in NamedColors) {
      parsed = NamedColors[lowerColor as ColorName];
    } else {
      const hex = trimmed.replace(/^(#|0x)/i, "");
      if (!/^[0-9a-fA-F]{1,6}$/.test(hex)) {
        throw new BuilderError(
          ErrorCode.InvalidColor,
          builderName,
          `Invalid color string: "${color}". Expected hex string, standard color name, RGB tuple, or number.`
        );
      }
      const normalizedHex =
        hex.length === 3
          ? hex
              .split("")
              .map((c) => c + c)
              .join("")
          : hex;
      parsed = Number.parseInt(normalizedHex, 16);
    }
  } else if (typeof color === "number") {
    if (!Number.isInteger(color)) {
      throw new BuilderError(
        ErrorCode.InvalidColor,
        builderName,
        `Color value ${color} must be an integer.`
      );
    }
    parsed = color;
  } else {
    throw new BuilderError(
      ErrorCode.InvalidColor,
      builderName,
      `Invalid color input of type ${typeof color}.`
    );
  }

  if (parsed < Limits.Color.Min || parsed > Limits.Color.Max) {
    throw new BuilderError(
      ErrorCode.InvalidColor,
      builderName,
      `Color value ${parsed} is out of bounds (must be between 0 and 16777215).`
    );
  }

  return parsed;
}
