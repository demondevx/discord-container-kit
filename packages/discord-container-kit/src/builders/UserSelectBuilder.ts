import { ComponentKind, AutoSelectPayload } from "../types/index.js";
import { AutoSelectBuilder } from "./AutoSelectBuilder.js";
import { deepClone } from "../internal/clone.js";

/**
 * Builder for User Select components (Type 5).
 */
export class UserSelectBuilder extends AutoSelectBuilder<AutoSelectPayload> {
  constructor(data?: Partial<AutoSelectPayload> | string) {
    if (typeof data === "string") {
      super({ type: ComponentKind.UserSelect });
      this.setCustomId(data);
    } else {
      super({ type: ComponentKind.UserSelect, ...data });
    }
  }

  /** Pre-selects specific user snowflake IDs. */
  public defaultUsers(...userIds: string[]): this {
    return this.setDefaultValues(...userIds.map((id) => ({ id, type: "user" as const })));
  }

  public clone(): this {
    const cloned = new UserSelectBuilder(deepClone(this.data)) as this;
    this.copyDefaultValuesTo(cloned);
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<AutoSelectPayload> {
    return {
      type: ComponentKind.UserSelect,
      ...this.getBasePayload(validationOverride),
    } as AutoSelectPayload;
  }
}
