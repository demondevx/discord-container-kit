import {
  AutoSelectPayload,
  ChannelSelectPayload,
  ComponentKind,
  LabelChildPayload,
  LabelPayload,
  StringSelectPayload,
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
  | CheckboxBuilder;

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
 * Wraps a form input (`TextInput`, `FileUpload`, `Select`, `RadioGroup`, `CheckboxGroup`, or `Checkbox`)
 * with a visible label and optional description.
 *
 * @example
 * ```ts
 * const label = new Label("Screenshot", new FileUpload("bug_img"))
 *   .description("Attach up to 3 screenshots showing the issue");
 * ```
 */
export class LabelBuilder extends BaseBuilder<LabelPayload> {
  private childBuilder?: LabelChildBuilder;

  constructor(
    dataOrLabel?: Partial<LabelPayload> | string,
    component?: LabelChildBuilder,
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
        this.childBuilder = hydrateLabelChild(dataOrLabel.component);
      }
    }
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

  public setComponent(component: LabelChildBuilder): this {
    const cloned = component.clone();
    // Discord API forbids `label` on TextInput when nested inside a Label component
    if (cloned instanceof TextInputBuilder) {
      cloned.clearLabel();
    }
    this.childBuilder = cloned;
    return this;
  }

  public component(component: LabelChildBuilder): this {
    return this.setComponent(component);
  }

  public clone(): this {
    const cloned = new LabelBuilder(deepClone(this.data));
    if (this.childBuilder) {
      cloned.childBuilder = this.childBuilder.clone();
    }
    return cloned as this;
  }

  public toJSON(): Readonly<LabelPayload> {
    assertRequired(this.data.label, "LabelBuilder", "label");
    assertRequired(this.childBuilder, "LabelBuilder", "component");

    const childJson = { ...(this.childBuilder.toJSON() as LabelChildPayload) };
    if (childJson.type === ComponentKind.TextInput && "label" in childJson) {
      delete childJson.label;
    }

    return {
      type: ComponentKind.Label,
      label: this.data.label,
      ...(this.data.description !== undefined && { description: this.data.description }),
      component: childJson,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
