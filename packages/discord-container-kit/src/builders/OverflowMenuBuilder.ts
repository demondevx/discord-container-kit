import {
  ComponentKind,
  OverflowMenuGroupPayload,
  OverflowMenuPayload,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertMaxItems, assertRequired, Limits } from "../validation/index.js";
import {
  MenuActionItemResolvable,
  OverflowMenuGroupBuilder,
} from "./OverflowMenuGroupBuilder.js";

export type OverflowMenuGroupResolvable =
  | OverflowMenuGroupBuilder
  | OverflowMenuGroupPayload
  | ((builder: OverflowMenuGroupBuilder) => OverflowMenuGroupBuilder);

function resolveOverflowGroup(input: OverflowMenuGroupResolvable): OverflowMenuGroupBuilder {
  if (typeof input === "function") {
    return input(new OverflowMenuGroupBuilder()).clone();
  }
  if (input instanceof OverflowMenuGroupBuilder) {
    return input.clone();
  }
  return new OverflowMenuGroupBuilder(input);
}

/**
 * Builder for Overflow Menu components (Type 25 — discord.js 14.29.0 preview).
 * Displays a compact three-dot action menu containing grouped clickable items.
 * Can be used as a `Section` accessory or inside an `ActionRow`.
 *
 * @example
 * ```ts
 * const menu = new OverflowMenu()
 *   .group("Moderation", (g) =>
 *     g.item("warn_user", "Warn", { emoji: "⚠️" })
 *      .danger("ban_user", "Ban User", { emoji: "🔨" })
 *   );
 * ```
 */
export class OverflowMenuBuilder extends BaseBuilder<OverflowMenuPayload> {
  private _groups: OverflowMenuGroupBuilder[] = [];

  constructor(data?: Partial<OverflowMenuPayload>) {
    super({ type: ComponentKind.OverflowMenu, ...data });

    if (data?.groups) {
      this._groups = data.groups.map((g) => new OverflowMenuGroupBuilder(g));
    }
  }

  /** Readonly view of groups currently in this overflow menu. */
  public get groups(): readonly OverflowMenuGroupBuilder[] {
    return this._groups;
  }

  public addGroups(
    ...input: (OverflowMenuGroupResolvable | readonly OverflowMenuGroupResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(input);
    this._groups.push(...flat.map(resolveOverflowGroup));
    assertMaxItems(this._groups, Limits.OverflowMenu.MaxGroups, "OverflowMenuBuilder", "groups");
    return this;
  }

  public add(
    ...input: (OverflowMenuGroupResolvable | readonly OverflowMenuGroupResolvable[])[]
  ): this {
    return this.addGroups(...input);
  }

  /**
   * Fluent shorthand to add a labeled or unlabeled group of menu actions.
   */
  public group(
    labelOrCallback: string | ((group: OverflowMenuGroupBuilder) => OverflowMenuGroupBuilder),
    itemsOrCallback?:
      | readonly MenuActionItemResolvable[]
      | ((group: OverflowMenuGroupBuilder) => OverflowMenuGroupBuilder)
  ): this {
    if (typeof labelOrCallback === "function") {
      return this.addGroups(labelOrCallback(new OverflowMenuGroupBuilder()));
    }

    const grp = new OverflowMenuGroupBuilder(labelOrCallback);
    if (typeof itemsOrCallback === "function") {
      return this.addGroups(itemsOrCallback(grp));
    }
    if (Array.isArray(itemsOrCallback)) {
      grp.addComponents(itemsOrCallback);
    }
    return this.addGroups(grp);
  }

  /** Removes, replaces, or inserts groups at a specific index. */
  public spliceGroups(
    index: number,
    deleteCount: number,
    ...groups: (OverflowMenuGroupResolvable | readonly OverflowMenuGroupResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(groups).map(resolveOverflowGroup);
    this._groups.splice(index, deleteCount, ...resolved);
    assertMaxItems(this._groups, Limits.OverflowMenu.MaxGroups, "OverflowMenuBuilder", "groups");
    return this;
  }

  public clearGroups(): this {
    this._groups = [];
    return this;
  }

  public clear(): this {
    return this.clearGroups();
  }

  public clone(): this {
    const cloned = new OverflowMenuBuilder(deepClone(this.data));
    cloned._groups = this._groups.map((g) => g.clone());
    return cloned as this;
  }

  public toJSON(validationOverride: boolean = true): Readonly<OverflowMenuPayload> {
    if (validationOverride) {
      assertRequired(
        this._groups.length > 0 ? true : undefined,
        "OverflowMenuBuilder",
        "groups"
      );
      assertMaxItems(this._groups, Limits.OverflowMenu.MaxGroups, "OverflowMenuBuilder", "groups");
    }

    return {
      type: ComponentKind.OverflowMenu,
      groups: this._groups.map((g) => g.toJSON(validationOverride)),
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
