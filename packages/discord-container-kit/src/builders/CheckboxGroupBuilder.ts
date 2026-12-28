import {
  CheckboxGroupPayload,
  ChoiceOptionPayload,
  ComponentKind,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import {
  assertMaxItems,
  assertRange,
  assertRequired,
  assertStringLength,
  Limits,
} from "../validation/index.js";

function validateCheckboxOption(opt: ChoiceOptionPayload): ChoiceOptionPayload {
  assertRequired(opt.label, "CheckboxGroupBuilder", "option.label");
  assertRequired(opt.value, "CheckboxGroupBuilder", "option.value");
  assertStringLength(
    opt.label,
    Limits.SelectOption.MaxLabelLength,
    "CheckboxGroupBuilder",
    "option.label"
  );
  assertStringLength(
    opt.value,
    Limits.SelectOption.MaxValueLength,
    "CheckboxGroupBuilder",
    "option.value"
  );
  if (opt.description !== undefined) {
    assertStringLength(
      opt.description,
      Limits.SelectOption.MaxDescriptionLength,
      "CheckboxGroupBuilder",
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
 * Builder for Modal V2 Checkbox Group components (Type 22).
 * Holds 1 to 10 multi-choice checkboxes inside a `LabelBuilder`.
 */
export class CheckboxGroupBuilder extends BaseBuilder<CheckboxGroupPayload> {
  private options: ChoiceOptionPayload[] = [];

  constructor(data?: Partial<CheckboxGroupPayload> | string) {
    if (typeof data === "string") {
      assertStringLength(data, Limits.Common.MaxCustomIdLength, "CheckboxGroupBuilder", "custom_id");
      super({ type: ComponentKind.CheckboxGroup, custom_id: data });
    } else {
      super({ type: ComponentKind.CheckboxGroup, ...data });
      if (data?.options) {
        this.options = data.options.map(validateCheckboxOption);
      }
    }
  }

  public setCustomId(customId: string): this {
    assertStringLength(
      customId,
      Limits.Common.MaxCustomIdLength,
      "CheckboxGroupBuilder",
      "custom_id"
    );
    this.data.custom_id = customId;
    return this;
  }

  public customId(customId: string): this {
    return this.setCustomId(customId);
  }

  public addOptions(...options: ChoiceOptionPayload[]): this {
    this.options.push(...options.map(validateCheckboxOption));
    assertMaxItems(
      this.options,
      Limits.CheckboxGroup.MaxOptions,
      "CheckboxGroupBuilder",
      "options"
    );
    return this;
  }

  public add(...options: ChoiceOptionPayload[]): this {
    return this.addOptions(...options);
  }

  public clearOptions(): this {
    this.options = [];
    return this;
  }

  public setMinValues(minValues: number): this {
    assertRange(
      minValues,
      Limits.CheckboxGroup.MinValues,
      Limits.CheckboxGroup.MaxValues,
      "CheckboxGroupBuilder",
      "min_values"
    );
    this.data.min_values = minValues;
    return this;
  }

  public minValues(minValues: number): this {
    return this.setMinValues(minValues);
  }

  public setMaxValues(maxValues: number): this {
    assertRange(
      maxValues,
      1,
      Limits.CheckboxGroup.MaxValues,
      "CheckboxGroupBuilder",
      "max_values"
    );
    this.data.max_values = maxValues;
    return this;
  }

  public maxValues(maxValues: number): this {
    return this.setMaxValues(maxValues);
  }

  public setRequired(required: boolean = true): this {
    this.data.required = required;
    return this;
  }

  public required(required: boolean = true): this {
    return this.setRequired(required);
  }

  public clone(): this {
    const cloned = new CheckboxGroupBuilder(deepClone(this.data));
    cloned.options = deepClone(this.options);
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<CheckboxGroupPayload> {
    if (validationOverride) {
      assertRequired(this.data.custom_id, "CheckboxGroupBuilder", "custom_id");
      assertRequired(
        this.options.length > 0 ? true : undefined,
        "CheckboxGroupBuilder",
        "options"
      );
      assertMaxItems(
        this.options,
        Limits.CheckboxGroup.MaxOptions,
        "CheckboxGroupBuilder",
        "options"
      );
    }

    return {
      type: ComponentKind.CheckboxGroup,
      custom_id: this.data.custom_id as string,
      options: deepClone(this.options),
      ...(this.data.min_values !== undefined && { min_values: this.data.min_values }),
      ...(this.data.max_values !== undefined && { max_values: this.data.max_values }),
      ...(this.data.required !== undefined && { required: this.data.required }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
