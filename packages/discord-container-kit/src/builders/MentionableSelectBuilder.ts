import { ComponentKind, AutoSelectPayload } from "../types/index.js";
import { AutoSelectBuilder } from "./AutoSelectBuilder.js";
import { deepClone } from "../internal/clone.js";

/**
 * Builder for Mentionable Select components (Type 7).
 */
export class MentionableSelectBuilder extends AutoSelectBuilder<AutoSelectPayload> {
  constructor(data?: Partial<AutoSelectPayload> | string) {
    if (typeof data === "string") {
      super({ type: ComponentKind.MentionableSelect });
      this.setCustomId(data);
    } else {
      super({ type: ComponentKind.MentionableSelect, ...data });
    }
  }

  /** Appends pre-selected user snowflake IDs. */
  public defaultUsers(...userIds: string[]): this {
    return this.setDefaultValues(
      ...this._defaultValues,
      ...userIds.map((id) => ({ id, type: "user" as const }))
    );
  }

  /** Appends pre-selected role snowflake IDs. */
  public defaultRoles(...roleIds: string[]): this {
    return this.setDefaultValues(
      ...this._defaultValues,
      ...roleIds.map((id) => ({ id, type: "role" as const }))
    );
  }

  public clone(): this {
    const cloned = new MentionableSelectBuilder(deepClone(this.data)) as this;
    this.copyDefaultValuesTo(cloned);
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<AutoSelectPayload> {
    return {
      type: ComponentKind.MentionableSelect,
      ...this.getBasePayload(validationOverride),
    } as AutoSelectPayload;
  }
}
