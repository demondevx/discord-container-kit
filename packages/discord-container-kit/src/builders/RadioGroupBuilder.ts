import { ChoiceOptionPayload, ComponentKind, RadioGroupPayload } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import {
  assertMaxItems,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";

function validateChoiceOption(opt: ChoiceOptionPayload, builderName: string): ChoiceOptionPayload {
  assertRequired(opt.label, builderName, "option.label");
  assertRequired(opt.value, builderName, "option.value");
  assertStringLength(opt.label, Limits.SelectOption.MaxLabelLength, builderName, "option.label");
  assertStringLength(opt.value, Limits.SelectOption.MaxValueLength, builderName, "option.value");
  if (opt.description !== undefined) {
    assertStringLength(
      opt.description,
      Limits.SelectOption.MaxDescriptionLength,
      builderName,
      "option.description"
    );
  }
  return {
    label: opt.label,
    value: opt.value,
    ...(opt.description !== undefined && { description: opt.description }),
    ...(opt.default !== undefined && { default: opt.default }),
  };
}

/**
 * Builder for Modal V2 Radio Group components (Type 21).
 * Holds 2 to 10 single-choice options inside a `LabelBuilder`.
 */
export class RadioGroupBuilder extends BaseBuilder<RadioGroupPayload> {
  private options: ChoiceOptionPayload[] = [];

  constructor(data?: Partial<RadioGroupPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "RadioGroupBuilder", "custom_id");
      super({ type: ComponentKind.RadioGroup, custom_id: data });
    } else {
      super({ type: ComponentKind.RadioGroup, ...data });
      if (data?.options) {
        this.options = data.options.map((o) => validateChoiceOption(o, "RadioGroupBuilder"));
      }
    }
  }

  public setCustomId(customId: string): this {
    assertStringLength(customId, Limits.Common.MaxCustomIdLength, "RadioGroupBuilder", "custom_id");
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public addOptions(...options: ChoiceOptionPayload[]): this {
    const validated = options.map((o) => validateChoiceOption(o, "RadioGroupBuilder"));
    this.options.push(...validated);
    assertMaxItems(this.options, Limits.RadioGroup.MaxOptions, "RadioGroupBuilder", "options");
    return this;
  }

  public add(...options: ChoiceOptionPayload[]): this {
    return this.addOptions(...options);
  }

  public clearOptions(): this {
    this.options = [];
    return this;
  }

  public setRequired(required: boolean = true): this {
    this.data.required = required;
    return this;
  }

  public required(required: boolean = true): this {
    return this.setRequired(required);
  }

  public clone(): this {
    const cloned = new RadioGroupBuilder(deepClone(this.data));
    cloned.options = deepClone(this.options);
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<RadioGroupPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "RadioGroupBuilder", "custom_id");
      if (this.options.length < Limits.RadioGroup.MinOptions) {
        throw new BuilderError(
          ErrorCode.OutOfRange,
          "RadioGroupBuilder",
          `RadioGroup requires at least ${Limits.RadioGroup.MinOptions} options (got ${this.options.length}).`
        );
      }
      assertMaxItems(this.options, Limits.RadioGroup.MaxOptions, "RadioGroupBuilder", "options");
    }

    return {
      type: ComponentKind.RadioGroup,
      custom_id: this.data.custom_id as string,
      options: deepClone(this.options),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
