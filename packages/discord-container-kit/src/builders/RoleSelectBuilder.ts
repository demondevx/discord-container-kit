import { ComponentKind, AutoSelectPayload } from "../types/index.js";
import { AutoSelectBuilder } from "./AutoSelectBuilder.js";
import { deepClone } from "../internal/clone.js";

/**
 * Builder for Role Select components (Type 6).
 */
export class RoleSelectBuilder extends AutoSelectBuilder<AutoSelectPayload> {
  constructor(data?: Partial<AutoSelectPayload> | string) {
    if (typeof data === "string") {
      super({ type: ComponentKind.RoleSelect });
      this.setCustomId(data);
    } else {
      super({ type: ComponentKind.RoleSelect, ...data });
    }
  }

  /** Pre-selects specific role snowflake IDs. */
  public defaultRoles(...roleIds: string[]): this {
    return this.setDefaultValues(...roleIds.map((id) => ({ id, type: "role" as const })));
  }

  public clone(): this {
    const cloned = new RoleSelectBuilder(deepClone(this.data)) as this;
    this.copyDefaultValuesTo(cloned);
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<AutoSelectPayload> {
    return {
      type: ComponentKind.RoleSelect,
      ...this.getBasePayload(validationOverride),
    } as AutoSelectPayload;
  }
}
