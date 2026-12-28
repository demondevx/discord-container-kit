import { scheduleStartupUpdateCheck } from "./config/index.js";

// Kick off a non-blocking, silent-on-offline background version check (skipped automatically in test/CI or if disabled)
scheduleStartupUpdateCheck();

// Configuration, Logging & Update Checker
export {
  PACKAGE_NAME,
  PACKAGE_VERSION,
  configure,
  setDebug,
  getConfig,
  resetConfig,
  checkForUpdates,
  compareSemver,
  type ContainerKitConfig,
  type LogLevel,
  type LoggerFn,
  type UpdateCheckResult,
  type CheckForUpdatesOptions,
} from "./config/index.js";

// Types & Enums
export * from "./types/index.js";

// Errors
export * from "./errors/index.js";

// Validation Limits
export { Limits } from "./validation/index.js";

// Utilities (Colors, Emojis, V2 Message Payloads, Embed Converter, Pagination)
export * from "./utilities/index.js";

// Builders
export * from "./builders/index.js";

// Short Convenience Aliases (Every Component!)
export { ContainerBuilder as Container } from "./builders/index.js";
export { SectionBuilder as Section } from "./builders/index.js";
export { ActionRowBuilder as ActionRow } from "./builders/index.js";
export { SeparatorBuilder as Separator } from "./builders/index.js";
export { CollapsibleBuilder as Collapsible } from "./builders/index.js";
export { CollapsibleItemBuilder as CollapsibleItem } from "./builders/index.js";
export { TextDisplayBuilder as TextDisplay } from "./builders/index.js";
export { ThumbnailBuilder as Thumbnail } from "./builders/index.js";
export { FileBuilder as File } from "./builders/index.js";
export { MediaGalleryBuilder as MediaGallery } from "./builders/index.js";
export { MediaGalleryItemBuilder as MediaGalleryItem } from "./builders/index.js";
export { ButtonBuilder as Button } from "./builders/index.js";
export { OverflowMenuBuilder as OverflowMenu } from "./builders/index.js";
export { OverflowMenuGroupBuilder as OverflowMenuGroup } from "./builders/index.js";
export { MenuActionItemBuilder as MenuActionItem } from "./builders/index.js";
export { StringSelectBuilder as StringSelect } from "./builders/index.js";
export { StringSelectOptionBuilder as StringSelectOption } from "./builders/index.js";
export { UserSelectBuilder as UserSelect } from "./builders/index.js";
export { RoleSelectBuilder as RoleSelect } from "./builders/index.js";
export { MentionableSelectBuilder as MentionableSelect } from "./builders/index.js";
export { ChannelSelectBuilder as ChannelSelect } from "./builders/index.js";
export { ModalBuilder as Modal } from "./builders/index.js";
export { LabelBuilder as Label } from "./builders/index.js";
export { TextInputBuilder as TextInput } from "./builders/index.js";
export { FileUploadBuilder as FileUpload } from "./builders/index.js";
export { RadioGroupBuilder as RadioGroup } from "./builders/index.js";
export { CheckboxGroupBuilder as CheckboxGroup } from "./builders/index.js";
export { CheckboxBuilder as Checkbox } from "./builders/index.js";
export { ColorPickerBuilder as ColorPicker } from "./builders/index.js";
