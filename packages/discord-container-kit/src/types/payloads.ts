import {
  ComponentKind,
  ButtonVariantType,
  MenuActionItemVariantType,
  SpacingSizeType,
  TextInputModeType,
  SelectDefaultValueKind,
} from "./enums.js";

/** Helper allowing either variadic arguments (`a, b`) or a single array (`[a, b]`). */
export type RestOrArray<T> = T[] | [readonly T[]];

// Basic Data Types
export interface PartialEmoji {
  id?: string;
  name?: string;
  animated?: boolean;
}

export type EmojiResolvable = string | PartialEmoji;

export interface UnfurledMediaItem {
  url: string;
  proxy_url?: string;
  width?: number | null;
  height?: number | null;
  placeholder?: string | null;
  placeholder_version?: number | null;
  content_type?: string | null;
  loading_state?: number;
  flags?: number;
  attachment_id?: string;
}

export interface SelectDefaultValue {
  id: string;
  type: SelectDefaultValueKind;
}

// ---------------------------------------------------------
// Top-Level / Layout Components
// ---------------------------------------------------------

export type CollapsibleChildPayload =
  | ActionRowPayload
  | SectionPayload
  | TextDisplayPayload
  | MediaGalleryPayload
  | FilePayload
  | SeparatorPayload;

export interface CollapsibleItemPayload {
  label: string;
  description?: string;
  expanded?: boolean;
  components: CollapsibleChildPayload[];
}

export interface CollapsiblePayload {
  type: typeof ComponentKind.Collapsible;
  items: CollapsibleItemPayload[];
  id?: number;
}

export type ContainerChildPayload =
  | ActionRowPayload
  | SectionPayload
  | TextDisplayPayload
  | MediaGalleryPayload
  | FilePayload
  | SeparatorPayload
  | CollapsiblePayload;

export interface ContainerPayload {
  type: typeof ComponentKind.Container;
  components: AnyComponentPayload[];
  accent_color?: number | null;
  spoiler?: boolean;
  id?: number;
}

export interface ActionRowPayload {
  type: typeof ComponentKind.ActionRow;
  components: (
    | ButtonPayload
    | AnySelectMenuPayload
    | TextInputPayload
    | OverflowMenuPayload
  )[];
  id?: number;
}

export type SectionAccessoryPayload =
  | ThumbnailPayload
  | ButtonPayload
  | OverflowMenuPayload;

export interface SectionPayload {
  type: typeof ComponentKind.Section;
  components: TextDisplayPayload[];
  accessory?: SectionAccessoryPayload;
  id?: number;
}

// ---------------------------------------------------------
// Content Components
// ---------------------------------------------------------

export interface TextDisplayPayload {
  type: typeof ComponentKind.TextDisplay;
  content: string;
  id?: number;
}

export interface ThumbnailPayload {
  type: typeof ComponentKind.Thumbnail;
  media: UnfurledMediaItem;
  description?: string;
  spoiler?: boolean;
  id?: number;
}

export interface MediaGalleryItemPayload {
  media: UnfurledMediaItem;
  description?: string;
  spoiler?: boolean;
}

export interface MediaGalleryPayload {
  type: typeof ComponentKind.MediaGallery;
  items: MediaGalleryItemPayload[];
  id?: number;
}

export interface FilePayload {
  type: typeof ComponentKind.File;
  file: UnfurledMediaItem;
  spoiler?: boolean;
  /** Read-only filename populated by Discord in API responses. */
  name?: string;
  /** Read-only file size in bytes populated by Discord in API responses. */
  size?: number;
  id?: number;
}

export interface SeparatorPayload {
  type: typeof ComponentKind.Separator;
  spacing?: SpacingSizeType;
  divider?: boolean;
  id?: number;
}

// ---------------------------------------------------------
// Interactive Components
// ---------------------------------------------------------

export interface ButtonPayload {
  type: typeof ComponentKind.Button;
  style: ButtonVariantType;
  label?: string;
  emoji?: PartialEmoji;
  custom_id?: string;
  url?: string;
  sku_id?: string;
  disabled?: boolean;
  id?: number;
}

export interface MenuActionItemPayload {
  type: typeof ComponentKind.MenuActionItem;
  style: MenuActionItemVariantType;
  label?: string;
  description?: string;
  emoji?: PartialEmoji;
  custom_id?: string;
  url?: string;
  disabled?: boolean;
  id?: number;
}

export interface OverflowMenuGroupPayload {
  label?: string;
  components: MenuActionItemPayload[];
}

export interface OverflowMenuPayload {
  type: typeof ComponentKind.OverflowMenu;
  groups: OverflowMenuGroupPayload[];
  id?: number;
}

export interface StringSelectOptionPayload {
  label: string;
  value: string;
  description?: string;
  emoji?: PartialEmoji;
  default?: boolean;
}

export interface StringSelectOptionInput {
  label: string;
  value: string;
  description?: string;
  emoji?: EmojiResolvable;
  default?: boolean;
}

export interface StringSelectPayload {
  type: typeof ComponentKind.StringSelect;
  custom_id: string;
  options: StringSelectOptionPayload[];
  placeholder?: string;
  min_values?: number;
  max_values?: number;
  required?: boolean;
  disabled?: boolean;
  id?: number;
}

export interface AutoSelectPayload {
  type:
    | typeof ComponentKind.UserSelect
    | typeof ComponentKind.RoleSelect
    | typeof ComponentKind.MentionableSelect
    | typeof ComponentKind.ChannelSelect;
  custom_id: string;
  placeholder?: string;
  min_values?: number;
  max_values?: number;
  required?: boolean;
  disabled?: boolean;
  default_values?: SelectDefaultValue[];
  id?: number;
}

export interface ChannelSelectPayload extends AutoSelectPayload {
  type: typeof ComponentKind.ChannelSelect;
  channel_types?: number[];
}

export type AnySelectMenuPayload =
  | StringSelectPayload
  | AutoSelectPayload
  | ChannelSelectPayload;

// ---------------------------------------------------------
// Modal & Form V2 Components
// ---------------------------------------------------------

export interface TextInputPayload {
  type: typeof ComponentKind.TextInput;
  custom_id: string;
  style: TextInputModeType;
  label?: string;
  min_length?: number;
  max_length?: number;
  required?: boolean;
  value?: string;
  placeholder?: string;
  id?: number;
}

export interface FileUploadPayload {
  type: typeof ComponentKind.FileUpload;
  custom_id: string;
  min_values?: number;
  max_values?: number;
  required?: boolean;
  /** Allowed file categories ("image", "video", "audio") or dot-prefixed extensions (".pdf", ".png"), max 10. */
  file_types?: string[];
  id?: number;
}

export interface ChoiceOptionPayload {
  label: string;
  value: string;
  description?: string;
  default?: boolean;
}

export interface RadioGroupPayload {
  type: typeof ComponentKind.RadioGroup;
  custom_id: string;
  options: ChoiceOptionPayload[];
  required?: boolean;
  id?: number;
}

export interface CheckboxGroupPayload {
  type: typeof ComponentKind.CheckboxGroup;
  custom_id: string;
  options: ChoiceOptionPayload[];
  min_values?: number;
  max_values?: number;
  required?: boolean;
  id?: number;
}

export interface CheckboxPayload {
  type: typeof ComponentKind.Checkbox;
  custom_id: string;
  default?: boolean;
  id?: number;
}

export interface ColorPickerPayload {
  type: typeof ComponentKind.ColorPicker;
  custom_id: string;
  /** Default 24-bit RGB integer (`0x000000` - `0xFFFFFF`) or `null`. */
  default?: number | null;
  required?: boolean;
  id?: number;
}

export type LabelChildPayload =
  | TextInputPayload
  | FileUploadPayload
  | AnySelectMenuPayload
  | RadioGroupPayload
  | CheckboxGroupPayload
  | CheckboxPayload
  | ColorPickerPayload;

export interface LabelPayload {
  type: typeof ComponentKind.Label;
  label: string;
  description?: string;
  component: LabelChildPayload;
  id?: number;
}

export type ModalComponentPayload = ActionRowPayload | LabelPayload;

export interface ModalPayload {
  custom_id: string;
  title: string;
  components: ModalComponentPayload[];
}

// ---------------------------------------------------------
// Message & Reply Helpers + Embed Migration Types
// ---------------------------------------------------------

export type MessageTopLevelPayload =
  | ContainerPayload
  | ActionRowPayload
  | SectionPayload
  | TextDisplayPayload
  | MediaGalleryPayload
  | FilePayload
  | SeparatorPayload
  | CollapsiblePayload;

export interface V2MessageOptions {
  /** Attach files/buffers alongside the Components V2 payload (e.g. for `attachment://` references). */
  files?: unknown[];
  /** Pass Discord allowedMentions rules (e.g. `{ parse: [] }`). */
  allowedMentions?: Record<string, unknown>;
  /** Suppress desktop/mobile push notifications (`MessageFlags.SuppressNotifications`). */
  silent?: boolean;
  /** Additional raw bitfield flags to OR with `MessageFlags.IsComponentsV2`. */
  flags?: number;
}

export interface V2ReplyOptions extends V2MessageOptions {
  /** Make the interaction reply visible only to the invoking user (`MessageFlags.Ephemeral`). */
  ephemeral?: boolean;
  /** Pass `withResponse: true` for discord.js v14.19+ interaction replies if desired. */
  withResponse?: boolean;
}

export interface V2MessagePayload {
  flags: number;
  components: MessageTopLevelPayload[];
  files?: unknown[];
  allowedMentions?: Record<string, unknown>;
  withResponse?: boolean;
}

export interface EmbedLike {
  title?: string;
  description?: string;
  url?: string;
  color?: number;
  timestamp?: string | Date;
  author?: {
    name?: string;
    url?: string;
    icon_url?: string;
    iconURL?: string;
  };
  thumbnail?: {
    url?: string;
  };
  image?: {
    url?: string;
  };
  footer?: {
    text?: string;
    icon_url?: string;
    iconURL?: string;
  };
  fields?: Array<{
    name: string;
    value: string;
    inline?: boolean;
  }>;
}

// ---------------------------------------------------------
// Union Type
// ---------------------------------------------------------

export type AnyComponentPayload =
  | ContainerPayload
  | ActionRowPayload
  | SectionPayload
  | TextDisplayPayload
  | ThumbnailPayload
  | MediaGalleryPayload
  | FilePayload
  | SeparatorPayload
  | ButtonPayload
  | AnySelectMenuPayload
  | TextInputPayload
  | LabelPayload
  | FileUploadPayload
  | RadioGroupPayload
  | CheckboxGroupPayload
  | CheckboxPayload
  | CollapsiblePayload
  | OverflowMenuPayload
  | MenuActionItemPayload
  | ColorPickerPayload;
