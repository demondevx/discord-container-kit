import { emitDebug, emitLog } from "../config/index.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import {
  ChoiceOptionPayload,
  ComponentKind,
  LabelPayload,
  ModalComponentPayload,
  ModalPayload,
} from "../types/index.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";
import { ColorResolvable } from "../utilities/color.js";
import { ActionRowBuilder } from "./ActionRowBuilder.js";
import { CheckboxBuilder } from "./CheckboxBuilder.js";
import { CheckboxGroupBuilder } from "./CheckboxGroupBuilder.js";
import { ColorPickerBuilder } from "./ColorPickerBuilder.js";
import { FileUploadBuilder } from "./FileUploadBuilder.js";
import { LabelBuilder, LabelChildBuilder } from "./LabelBuilder.js";
import { RadioGroupBuilder } from "./RadioGroupBuilder.js";
import { TextInputBuilder } from "./TextInputBuilder.js";

export type ModalChildBuilder = LabelBuilder | ActionRowBuilder;
export type ModalChildResolvable = ModalChildBuilder | ModalComponentPayload;

function resolveModalChild(input: ModalChildResolvable): ModalChildBuilder {
  if (input instanceof LabelBuilder || input instanceof ActionRowBuilder) {
    return input.clone();
  }
  return input.type === ComponentKind.Label
    ? new LabelBuilder(input)
    : new ActionRowBuilder(input);
}

/**
 * Fluent builder for Discord Modals (supports Modals V2 `Label` components — including `FileUpload` file_types & `ColorPicker` — and legacy `ActionRow` inputs).
 */
export class ModalBuilder {
  public readonly data: { custom_id?: string; title?: string };
  private _components: ModalChildBuilder[] = [];

  constructor(dataOrCustomId?: Partial<ModalPayload> | string, title?: string) {
    if (typeof dataOrCustomId === "string") {
      assertStringLength(dataOrCustomId, Limits.Common.MaxCustomIdLength, "ModalBuilder", "custom_id");
      this.data = { custom_id: dataOrCustomId };
      if (title !== undefined) this.setTitle(title);
    } else {
      this.data = {
        custom_id: dataOrCustomId?.custom_id,
        title: dataOrCustomId?.title,
      };
      if (dataOrCustomId?.components) {
        this._components = dataOrCustomId.components.map(resolveModalChild);
      }
    }
  }

  /** Readonly view of child components currently in this Modal. */
  public get components(): readonly ModalChildBuilder[] {
    return this._components;
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "ModalBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public setTitle(title: string): this {
    assertStringLength(title, Limits.Modal.MaxTitleLength, "ModalBuilder", "title");
    this.data.title = title;
    return this;
  }

  public title(title: string): this {
    return this.setTitle(title);
  }

  public addComponents(
    ...components: (ModalChildResolvable | readonly ModalChildResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(components);
    this._components.push(...flat.map(resolveModalChild));
    assertMaxItems(this._components, Limits.Modal.MaxComponents, "ModalBuilder", "components");
    return this;
  }

  public add(
    ...components: (ModalChildResolvable | readonly ModalChildResolvable[])[]
  ): this {
    return this.addComponents(...components);
  }

  /** Adds Label components (matching discord.js `ModalBuilder#addLabelComponents(...)`). */
  public addLabelComponents(
    ...labels: (
      | LabelBuilder
      | LabelPayload
      | ((builder: LabelBuilder) => LabelBuilder)
      | readonly (LabelBuilder | LabelPayload | ((builder: LabelBuilder) => LabelBuilder))[]
    )[]
  ): this {
    const resolved = normalizeRestOrArray(labels).map((entry) => {
      if (typeof entry === "function") return entry(new LabelBuilder());
      if (entry instanceof LabelBuilder) return entry;
      return new LabelBuilder(entry);
    });
    return this.addComponents(...resolved);
  }

  /** Removes, replaces, or inserts modal components at a specific index. */
  public spliceComponents(
    index: number,
    deleteCount: number,
    ...components: (ModalChildResolvable | readonly ModalChildResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(components).map(resolveModalChild);
    this._components.splice(index, deleteCount, ...resolved);
    assertMaxItems(this._components, Limits.Modal.MaxComponents, "ModalBuilder", "components");
    return this;
  }

  /** Wraps any Modal V2 input in a `Label` and adds it. */
  public label(
    labelText: string,
    component: LabelChildBuilder,
    description?: string
  ): this {
    return this.addComponents(new LabelBuilder(labelText, component, description));
  }

  /** Shorthand to add a labeled single-line `TextInput` (Modal V2). */
  public shortInput(
    customId: string,
    labelText: string,
    options?: {
      description?: string;
      placeholder?: string;
      value?: string;
      minLength?: number;
      maxLength?: number;
      required?: boolean;
    }
  ): this {
    const input = TextInputBuilder.short(customId);
    if (options?.placeholder !== undefined) input.placeholder(options.placeholder);
    if (options?.value !== undefined) input.value(options.value);
    if (options?.minLength !== undefined) input.minLength(options.minLength);
    if (options?.maxLength !== undefined) input.maxLength(options.maxLength);
    if (options?.required !== undefined) input.required(options.required);
    return this.label(labelText, input, options?.description);
  }

  /** Shorthand to add a labeled multi-line `TextInput` (Modal V2). */
  public paragraphInput(
    customId: string,
    labelText: string,
    options?: {
      description?: string;
      placeholder?: string;
      value?: string;
      minLength?: number;
      maxLength?: number;
      required?: boolean;
    }
  ): this {
    const input = TextInputBuilder.paragraph(customId);
    if (options?.placeholder !== undefined) input.placeholder(options.placeholder);
    if (options?.value !== undefined) input.value(options.value);
    if (options?.minLength !== undefined) input.minLength(options.minLength);
    if (options?.maxLength !== undefined) input.maxLength(options.maxLength);
    if (options?.required !== undefined) input.required(options.required);
    return this.label(labelText, input, options?.description);
  }

  /** Shorthand to add a labeled `FileUpload` input (Modal V2, with optional `fileTypes` filter). */
  public fileUpload(
    customId: string,
    labelText: string,
    options?: {
      description?: string;
      minValues?: number;
      maxValues?: number;
      required?: boolean;
      fileTypes?: readonly string[];
    }
  ): this {
    const upload = new FileUploadBuilder(customId);
    if (options?.minValues !== undefined) upload.minValues(options.minValues);
    if (options?.maxValues !== undefined) upload.maxValues(options.maxValues);
    if (options?.required !== undefined) upload.required(options.required);
    if (options?.fileTypes?.length) upload.setFileTypes(options.fileTypes);
    return this.label(labelText, upload, options?.description);
  }

  /** Shorthand to add a labeled `RadioGroup` input (Modal V2). */
  public radioGroup(
    customId: string,
    labelText: string,
    choices: ChoiceOptionPayload[],
    options?: { description?: string; required?: boolean }
  ): this {
    const group = new RadioGroupBuilder(customId).addOptions(...choices);
    if (options?.required !== undefined) group.required(options.required);
    return this.label(labelText, group, options?.description);
  }

  /** Shorthand to add a labeled `CheckboxGroup` input (Modal V2). */
  public checkboxGroup(
    customId: string,
    labelText: string,
    choices: ChoiceOptionPayload[],
    options?: {
      description?: string;
      minValues?: number;
      maxValues?: number;
      required?: boolean;
    }
  ): this {
    const group = new CheckboxGroupBuilder(customId).addOptions(...choices);
    if (options?.minValues !== undefined) group.minValues(options.minValues);
    if (options?.maxValues !== undefined) group.maxValues(options.maxValues);
    if (options?.required !== undefined) group.required(options.required);
    return this.label(labelText, group, options?.description);
  }

  /** Shorthand to add a labeled single `Checkbox` input (Modal V2). */
  public checkbox(
    customId: string,
    labelText: string,
    options?: { description?: string; default?: boolean }
  ): this {
    const box = new CheckboxBuilder(customId);
    if (options?.default !== undefined) box.default(options.default);
    return this.label(labelText, box, options?.description);
  }

  /** Shorthand to add a labeled `ColorPicker` input (Modal V2 — discord.js 14.29.0 preview). */
  public colorPicker(
    customId: string,
    labelText: string,
    options?: {
      description?: string;
      defaultColor?: ColorResolvable | null;
      required?: boolean;
    }
  ): this {
    const picker = new ColorPickerBuilder(customId);
    if (options?.defaultColor !== undefined) picker.setDefaultColor(options.defaultColor);
    if (options?.required !== undefined) picker.setRequired(options.required);
    return this.label(labelText, picker, options?.description);
  }

  public clear(): this {
    this._components = [];
    return this;
  }

  public debug(label?: string): this {
    const json = this.toJSON(false);
    const header = label ? `ModalBuilder (${label})` : "ModalBuilder";
    emitLog("info", `${header}:\n${JSON.stringify(json, null, 2)}`);
    return this;
  }

  public clone(): ModalBuilder {
    const cloned = new ModalBuilder(deepClone(this.data));
    cloned._components = this._components.map((c) => c.clone());
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ModalPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "ModalBuilder", "custom_id");
      assertRequired(this.data.title, "ModalBuilder", "title");
      assertRequired(
        this._components.length > 0 ? true : undefined,
        "ModalBuilder",
        "components"
      );
      assertMaxItems(this._components, Limits.Modal.MaxComponents, "ModalBuilder", "components");
    }

    const components = this._components.map(
      (c) => c.toJSON(validationOverride) as ModalComponentPayload
    );

    emitDebug(
      "ModalBuilder",
      `Serialized modal "${this.data.custom_id ?? ""}" (${components.length} components)`
    );

    return {
      custom_id: this.data.custom_id as string,
      title: this.data.title as string,
      components,
    };
  }
}
