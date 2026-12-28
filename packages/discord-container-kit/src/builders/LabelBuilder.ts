import {
  AutoSelectPayload,
  ChannelSelectPayload,
  CheckboxGroupPayload,
  CheckboxPayload,
  ColorPickerPayload,
  ComponentKind,
  FileUploadPayload,
  LabelChildPayload,
  LabelPayload,
  RadioGroupPayload,
  StringSelectPayload,
  TextInputPayload,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { assertRequired, assertStringLength, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { TextInputBuilder } from "./TextInputBuilder.js";
import { FileUploadBuilder } from "./FileUploadBuilder.js";
import { StringSelectBuilder } from "./StringSelectBuilder.js";
import { UserSelectBuilder } from "./UserSelectBuilder.js";
import { RoleSelectBuilder } from "./RoleSelectBuilder.js";
import { MentionableSelectBuilder } from "./MentionableSelectBuilder.js";
import { ChannelSelectBuilder } from "./ChannelSelectBuilder.js";
import { RadioGroupBuilder } from "./RadioGroupBuilder.js";
import { CheckboxGroupBuilder } from "./CheckboxGroupBuilder.js";
import { CheckboxBuilder } from "./CheckboxBuilder.js";
import { ColorPickerBuilder } from "./ColorPickerBuilder.js";

export type LabelChildBuilder =
  | TextInputBuilder
  | FileUploadBuilder
  | StringSelectBuilder
  | UserSelectBuilder
  | RoleSelectBuilder
  | MentionableSelectBuilder
  | ChannelSelectBuilder
  | RadioGroupBuilder
  | CheckboxGroupBuilder
  | CheckboxBuilder
  | ColorPickerBuilder;

function hydrateLabelChild(raw: LabelChildPayload): LabelChildBuilder {
  switch (raw.type) {
    case ComponentKind.TextInput:
      return new TextInputBuilder(raw);
    case ComponentKind.FileUpload:
      return new FileUploadBuilder(raw);
    case ComponentKind.StringSelect:
      return new StringSelectBuilder(raw as StringSelectPayload);
    case ComponentKind.UserSelect:
      return new UserSelectBuilder(raw as AutoSelectPayload);
    case ComponentKind.RoleSelect:
      return new RoleSelectBuilder(raw as AutoSelectPayload);
    case ComponentKind.MentionableSelect:
      return new MentionableSelectBuilder(raw as AutoSelectPayload);
    case ComponentKind.ChannelSelect:
      return new ChannelSelectBuilder(raw as ChannelSelectPayload);
    case ComponentKind.RadioGroup:
      return new RadioGroupBuilder(raw);
    case ComponentKind.CheckboxGroup:
      return new CheckboxGroupBuilder(raw);
    case ComponentKind.Checkbox:
      return new CheckboxBuilder(raw);
    case ComponentKind.ColorPicker:
      return new ColorPickerBuilder(raw);
    default:
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "LabelBuilder",
        "Unsupported component type inside Label."
      );
  }
}

/**
 * Builder for Modal V2 Label components (Type 18).
 * Wraps a form input (`TextInput`, `FileUpload`, `Select`, `RadioGroup`, `CheckboxGroup`, `Checkbox`, or `ColorPicker`)
 * with a visible label and optional description.
 */
export class LabelBuilder extends BaseBuilder<LabelPayload> {
  private _childBuilder?: LabelChildBuilder;

  constructor(
    dataOrLabel?: Partial<LabelPayload> | string,
    component?: LabelChildBuilder | LabelChildPayload,
    description?: string
  ) {
    if (typeof dataOrLabel === "string") {
      assertStringLength(dataOrLabel, Limits.Label.MaxLabelLength, "LabelBuilder", "label");
      super({ type: ComponentKind.Label, label: dataOrLabel });
      if (description !== undefined) this.setDescription(description);
      if (component !== undefined) this.setComponent(component);
    } else {
      super({ type: ComponentKind.Label, ...dataOrLabel });
      if (dataOrLabel?.component) {
        this._childBuilder = hydrateLabelChild(dataOrLabel.component);
      }
    }
  }

  /** Readonly view of the wrapped input builder inside this Label. */
  public get childComponent(): LabelChildBuilder | undefined {
    return this._childBuilder;
  }

  public setLabel(label: string): this {
    assertStringLength(label, Limits.Label.MaxLabelLength, "LabelBuilder", "label");
    this.data.label = label;
    return this;
  }

  public label(label: string): this {
    return this.setLabel(label);
  }

  public setDescription(description: string): this {
    assertStringLength(
      description,
      Limits.Label.MaxDescriptionLength,
      "LabelBuilder",
      "description"
    );
    this.data.description = description;
    return this;
  }

  public description(description: string): this {
    return this.setDescription(description);
  }

  public clearDescription(): this {
    delete this.data.description;
    return this;
  }

  public setComponent(component: LabelChildBuilder | LabelChildPayload): this {
    const resolved =
      "clone" in component && typeof component.clone === "function"
        ? component.clone()
        : hydrateLabelChild(component as LabelChildPayload);

    if (resolved instanceof TextInputBuilder) {
      resolved.clearLabel();
    }
    this._childBuilder = resolved;
    return this;
  }

  public component(component: LabelChildBuilder | LabelChildPayload): this {
    return this.setComponent(component);
  }

  // --- discord.js Typed Component Setters ---

  public setTextInputComponent(
    input: TextInputBuilder | TextInputPayload | ((b: TextInputBuilder) => TextInputBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new TextInputBuilder()) : input
    );
  }

  public setFileUploadComponent(
    input: FileUploadBuilder | FileUploadPayload | ((b: FileUploadBuilder) => FileUploadBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new FileUploadBuilder()) : input
    );
  }

  public setColorPickerComponent(
    input: ColorPickerBuilder | ColorPickerPayload | ((b: ColorPickerBuilder) => ColorPickerBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new ColorPickerBuilder()) : input
    );
  }

  public setRadioGroupComponent(
    input: RadioGroupBuilder | RadioGroupPayload | ((b: RadioGroupBuilder) => RadioGroupBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new RadioGroupBuilder()) : input
    );
  }

  public setCheckboxGroupComponent(
    input:
      | CheckboxGroupBuilder
      | CheckboxGroupPayload
      | ((b: CheckboxGroupBuilder) => CheckboxGroupBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new CheckboxGroupBuilder()) : input
    );
  }

  public setCheckboxComponent(
    input: CheckboxBuilder | CheckboxPayload | ((b: CheckboxBuilder) => CheckboxBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new CheckboxBuilder()) : input
    );
  }

  public setStringSelectMenuComponent(
    input:
      | StringSelectBuilder
      | StringSelectPayload
      | ((b: StringSelectBuilder) => StringSelectBuilder)
  ): this {
    return this.setComponent(
      typeof input === "function" ? input(new StringSelectBuilder()) : input
    );
  }

  public clone(): this {
    const cloned = new LabelBuilder(deepClone(this.data));
    if (this._childBuilder) {
      cloned._childBuilder = this._childBuilder.clone();
    }
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<LabelPayload> {
    if (validationOverride) {
      assertRequired(this.data.label, "LabelBuilder", "label");
      assertRequired(this._childBuilder, "LabelBuilder", "component");
    }

    const childJson = this._childBuilder
      ? ({ ...(this._childBuilder.toJSON(validationOverride) as LabelChildPayload) } as LabelChildPayload)
      : (undefined as unknown as LabelChildPayload);

    if (childJson && childJson.type === ComponentKind.TextInput && "label" in childJson) {
      delete childJson.label;
    }

    return {
      type: ComponentKind.Label,
      label: this.data.label as string,
      ...(this.data.description !== undefined && { description: this.data.description }),
      component: childJson,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
