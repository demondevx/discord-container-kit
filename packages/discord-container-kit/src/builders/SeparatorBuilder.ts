import { ComponentKind, SeparatorPayload, SpacingSize, SpacingSizeType } from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";

/**
 * Builder for Separator components (Type 14).
 * Adds vertical spacing and an optional horizontal divider line inside a Container or Message.
 */
export class SeparatorBuilder extends BaseBuilder<SeparatorPayload> {
  constructor(data?: Partial<SeparatorPayload>) {
    super({ type: ComponentKind.Separator, ...data });
  }

  /** Creates a small visible divider line. */
  public static small(divider: boolean = true): SeparatorBuilder {
    return new SeparatorBuilder({ spacing: SpacingSize.Small, divider });
  }

  /** Creates a large visible divider line. */
  public static large(divider: boolean = true): SeparatorBuilder {
    return new SeparatorBuilder({ spacing: SpacingSize.Large, divider });
  }

  /** Creates invisible vertical whitespace (`divider: false`). */
  public static space(size: "small" | "large" = "small"): SeparatorBuilder {
    return new SeparatorBuilder({
      spacing: size === "large" ? SpacingSize.Large : SpacingSize.Small,
      divider: false,
    });
  }

  /**
   * Sets the spacing size of the separator (`SpacingSize.Small` = 1, `SpacingSize.Large` = 2).
   */
  public setSpacing(spacing: SpacingSizeType | "small" | "large"): this {
    if (spacing === "small") {
      this.data.spacing = SpacingSize.Small;
    } else if (spacing === "large") {
      this.data.spacing = SpacingSize.Large;
    } else {
      this.data.spacing = spacing;
    }
    return this;
  }

  /** Alias for `setSpacing` */
  public spacing(spacing: SpacingSizeType | "small" | "large"): this {
    return this.setSpacing(spacing);
  }

  /** Resets the spacing size back to Discord's default. */
  public clearSpacing(): this {
    delete this.data.spacing;
    return this;
  }

  /** Sets spacing to Small (1) */
  public small(): this {
    return this.setSpacing(SpacingSize.Small);
  }

  /** Sets spacing to Large (2) */
  public large(): this {
    return this.setSpacing(SpacingSize.Large);
  }

  /**
   * Sets whether the divider line is visible.
   */
  public setDivider(divider: boolean): this {
    this.data.divider = divider;
    return this;
  }

  /** Alias for `setDivider` */
  public divider(divider: boolean = true): this {
    return this.setDivider(divider);
  }

  /** Hides the visible divider line (acts as pure vertical spacing). */
  public hidden(): this {
    return this.setDivider(false);
  }

  public clone(): this {
    return new SeparatorBuilder(deepClone(this.data)) as this;
  }

  public toJSON(_validationOverride: boolean = true): Readonly<SeparatorPayload> {
    return {
      type: ComponentKind.Separator,
      ...(this.data.spacing !== undefined && { spacing: this.data.spacing }),
      ...(this.data.divider !== undefined && { divider: this.data.divider }),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
