/**
 * Discord Component Types (Components V2 + Modals V2 + discord.js 14.29.0)
 */
export const ComponentKind = {
  ActionRow: 1,
  Button: 2,
  StringSelect: 3,
  TextInput: 4,
  UserSelect: 5,
  RoleSelect: 6,
  MentionableSelect: 7,
  ChannelSelect: 8,
  Section: 9,
  TextDisplay: 10,
  Thumbnail: 11,
  MediaGallery: 12,
  File: 13,
  Separator: 14,
  ContentInventoryEntry: 16,
  Container: 17,
  Label: 18,
  FileUpload: 19,
  RadioGroup: 21,
  CheckboxGroup: 22,
  Checkbox: 23,
  Collapsible: 24,
  OverflowMenu: 25,
  MenuActionItem: 26,
  ColorPicker: 28,
} as const;

export type ComponentKindType = (typeof ComponentKind)[keyof typeof ComponentKind];

/**
 * Discord Button Styles
 */
export const ButtonVariant = {
  Primary: 1,
  Secondary: 2,
  Success: 3,
  Danger: 4,
  Link: 5,
  Premium: 6,
} as const;

export type ButtonVariantType = (typeof ButtonVariant)[keyof typeof ButtonVariant];

/**
 * Discord Menu Action Item Styles (used inside OverflowMenu groups)
 */
export const MenuActionItemVariant = {
  Default: 1,
  Danger: 2,
  Link: 3,
} as const;

export type MenuActionItemVariantType =
  (typeof MenuActionItemVariant)[keyof typeof MenuActionItemVariant];

/**
 * Discord Separator Spacing Sizes
 */
export const SpacingSize = {
  Small: 1,
  Large: 2,
} as const;

export type SpacingSizeType = (typeof SpacingSize)[keyof typeof SpacingSize];

/**
 * Discord Text Input Styles
 */
export const TextInputMode = {
  Short: 1,
  Paragraph: 2,
} as const;

export type TextInputModeType = (typeof TextInputMode)[keyof typeof TextInputMode];

/**
 * Discord Channel Types (for ChannelSelect filtering)
 */
export const ChannelKind = {
  GuildText: 0,
  DM: 1,
  GuildVoice: 2,
  GroupDM: 3,
  GuildCategory: 4,
  GuildAnnouncement: 5,
  AnnouncementThread: 10,
  PublicThread: 11,
  PrivateThread: 12,
  GuildStageVoice: 13,
  GuildDirectory: 14,
  GuildForum: 15,
  GuildMedia: 16,
} as const;

export type ChannelKindType = (typeof ChannelKind)[keyof typeof ChannelKind];

/**
 * Discord Message Flags used with Components V2
 */
export const V2MessageFlags = {
  SuppressEmbeds: 4,
  Ephemeral: 64,
  SuppressNotifications: 4096,
  IsComponentsV2: 32768,
} as const;

export type V2MessageFlagType = (typeof V2MessageFlags)[keyof typeof V2MessageFlags];

/**
 * Discord Select Menu Default Value Types
 */
export type SelectDefaultValueKind = "user" | "role" | "channel";
