import { emitDebug, emitLog } from "../config/index.js";
import { deepClone } from "../internal/clone.js";
import {
  ChoiceOptionPayload,
  ComponentKind,
  ModalComponentPayload,
  ModalPayload,
} from "../types/index.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";
import { ActionRowBuilder } from "./ActionRowBuilder.js";
import { CheckboxBuilder } from "./CheckboxBuilder.js";
import { CheckboxGroupBuilder } from "./CheckboxGroupBuilder.js";
import { FileUploadBuilder } from "./FileUploadBuilder.js";
import { LabelBuilder, LabelChildBuilder } from "./LabelBuilder.js";
import { RadioGroupBuilder } from "./RadioGroupBuilder.js";
import { TextInputBuilder } from "./TextInputBuilder.js";

export type ModalChildBuilder = LabelBuilder | ActionRowBuilder;

/**
 * Fluent builder for Discord Modals (supports both new Modals V2 `Label` components and legacy `ActionRow` inputs).
 * Compatible directly with `interaction.showModal(modal)`.
 *
 * @example
 * ```ts
 * const modal = new Modal("bug_modal", "Report a Bug")
 *   .shortInput("bug_title", "Summary", { placeholder: "Brief issue summary" })
 *   .paragraphInput("bug_steps", "Steps to Reproduce", { description: "How can we trigger it?" })
 *   .fileUpload("bug_files", "Screenshots", { maxValues: 3, required: false });
 *
 * await interaction.showModal(modal.toJSON());
 * ```
 */
export class ModalBuilder {
  private data: { custom_id?: string; title?: string };
  private components: ModalChildBuilder[] = [];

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
        this.components = dataOrCustomId.components.map((c) =>
          c.type === ComponentKind.Label ? new LabelBuilder(c) : new ActionRowBuilder(c)
        );
      }
    }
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

  public addComponents(...components: ModalChildBuilder[]): this {
    this.components.push(...components.map((c) => c.clone()));
    assertMaxItems(this.components, Limits.Modal.MaxComponents, "ModalBuilder", "components");
    return this;
  }

  public add(...components: ModalChildBuilder[]): this {
    return this.addComponents(...components);
  }

  /** Wraps any Modal V2 input (`TextInput`, `FileUpload`, `Select`, `RadioGroup`, `CheckboxGroup`, `Checkbox`) in a `Label` and adds it. */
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

  /** Shorthand to add a labeled `FileUpload` input (Modal V2). */
  public fileUpload(
    customId: string,
    labelText: string,
    options?: {
      description?: string;
      minValues?: number;
      maxValues?: number;
      required?: boolean;
    }
  ): this {
    const upload = new FileUploadBuilder(customId);
    if (options?.minValues !== undefined) upload.minValues(options.minValues);
    if (options?.maxValues !== undefined) upload.maxValues(options.maxValues);
    if (options?.required !== undefined) upload.required(options.required);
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

  public clear(): this {
    this.components = [];
    return this;
  }

  public debug(label?: string): this {
    const json = this.toJSON();
    const header = label ? `ModalBuilder (${label})` : "ModalBuilder";
    emitLog("info", `${header}:\n${JSON.stringify(json, null, 2)}`);
    return this;
  }

  public clone(): ModalBuilder {
    const cloned = new ModalBuilder(deepClone(this.data));
    cloned.components = this.components.map((c) => c.clone());
    return cloned;
  }

  public toJSON(): Readonly<ModalPayload> {
    assertRequired(this.data.custom_id, "ModalBuilder", "custom_id");
    assertRequired(this.data.title, "ModalBuilder", "title");
    assertRequired(
      this.components.length > 0 ? true : undefined,
      "ModalBuilder",
      "components"
    );
    assertMaxItems(this.components, Limits.Modal.MaxComponents, "ModalBuilder", "components");

    const components = this.components.map((c) => c.toJSON() as ModalComponentPayload);

    emitDebug(
      "ModalBuilder",
      `Serialized modal "${this.data.custom_id}" (${components.length} components)`
    );

    return {
      custom_id: this.data.custom_id,
      title: this.data.title,
      components,
    };
  }
}
