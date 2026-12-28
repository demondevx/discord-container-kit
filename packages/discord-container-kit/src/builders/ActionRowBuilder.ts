import {
  ComponentKind,
  ActionRowPayload,
  AnySelectMenuPayload,
  AutoSelectPayload,
  ButtonPayload,
  ChannelSelectPayload,
  OverflowMenuPayload,
  StringSelectPayload,
  TextInputPayload,
} from "../types/index.js";
import { BaseBuilder } from "./BaseBuilder.js";
import { deepClone } from "../internal/clone.js";
import { normalizeRestOrArray } from "../internal/normalize.js";
import { assertRequired, Limits } from "../validation/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { ButtonBuilder } from "./ButtonBuilder.js";
import { StringSelectBuilder } from "./StringSelectBuilder.js";
import { UserSelectBuilder } from "./UserSelectBuilder.js";
import { RoleSelectBuilder } from "./RoleSelectBuilder.js";
import { MentionableSelectBuilder } from "./MentionableSelectBuilder.js";
import { ChannelSelectBuilder } from "./ChannelSelectBuilder.js";
import { TextInputBuilder } from "./TextInputBuilder.js";
import { OverflowMenuBuilder } from "./OverflowMenuBuilder.js";

export type AnySelectBuilder =
  | StringSelectBuilder
  | UserSelectBuilder
  | RoleSelectBuilder
  | MentionableSelectBuilder
  | ChannelSelectBuilder;

export type ActionRowChildBuilder =
  | ButtonBuilder
  | AnySelectBuilder
  | TextInputBuilder
  | OverflowMenuBuilder;

export type ActionRowChildPayload =
  | ButtonPayload
  | AnySelectMenuPayload
  | TextInputPayload
  | OverflowMenuPayload;

export type ActionRowChildResolvable = ActionRowChildBuilder | ActionRowChildPayload;

function resolveActionRowChild(input: ActionRowChildResolvable): ActionRowChildBuilder {
  if (
    input instanceof ButtonBuilder ||
    input instanceof StringSelectBuilder ||
    input instanceof UserSelectBuilder ||
    input instanceof RoleSelectBuilder ||
    input instanceof MentionableSelectBuilder ||
    input instanceof ChannelSelectBuilder ||
    input instanceof TextInputBuilder ||
    input instanceof OverflowMenuBuilder
  ) {
    return input.clone();
  }

  switch (input.type) {
    case ComponentKind.Button:
      return new ButtonBuilder(input);
    case ComponentKind.StringSelect:
      return new StringSelectBuilder(input as StringSelectPayload);
    case ComponentKind.UserSelect:
      return new UserSelectBuilder(input as AutoSelectPayload);
    case ComponentKind.RoleSelect:
      return new RoleSelectBuilder(input as AutoSelectPayload);
    case ComponentKind.MentionableSelect:
      return new MentionableSelectBuilder(input as AutoSelectPayload);
    case ComponentKind.ChannelSelect:
      return new ChannelSelectBuilder(input as ChannelSelectPayload);
    case ComponentKind.TextInput:
      return new TextInputBuilder(input);
    case ComponentKind.OverflowMenu:
      return new OverflowMenuBuilder(input);
    default:
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "ActionRowBuilder",
        `Unsupported component type inside ActionRow.`
      );
  }
}

/**
 * Builder for Action Row components (Type 1).
 * Holds up to 5 Buttons, 1 Select Menu, 1 OverflowMenu, or 1 legacy Modal Text Input.
 */
export class ActionRowBuilder extends BaseBuilder<ActionRowPayload> {
  private _components: ActionRowChildBuilder[] = [];

  constructor(data?: Partial<ActionRowPayload>) {
    super({ type: ComponentKind.ActionRow, ...data });

    if (data?.components) {
      this._components = data.components.map((c) => resolveActionRowChild(c));
    }
  }

  /** Readonly view of child builders currently in this ActionRow. */
  public get components(): readonly ActionRowChildBuilder[] {
    return this._components;
  }

  public addComponents(
    ...components: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    const flat = normalizeRestOrArray(components);
    this._components.push(...flat.map(resolveActionRowChild));
    this.validateNesting();
    return this;
  }

  public add(
    ...components: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    return this.addComponents(...components);
  }

  /** Replaces all components in this ActionRow in one call (matching discord.js `.setComponents(...)`). */
  public setComponents(
    ...components: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    this._components = normalizeRestOrArray(components).map(resolveActionRowChild);
    this.validateNesting();
    return this;
  }

  /** Adds an OverflowMenu component to this ActionRow (matching discord.js 14.29.0 `.addOverflowMenuComponents(...)`). */
  public addOverflowMenuComponents(
    ...input: (
      | OverflowMenuBuilder
      | OverflowMenuPayload
      | ((builder: OverflowMenuBuilder) => OverflowMenuBuilder)
      | readonly (
          | OverflowMenuBuilder
          | OverflowMenuPayload
          | ((builder: OverflowMenuBuilder) => OverflowMenuBuilder)
        )[]
    )[]
  ): this {
    const menus = normalizeRestOrArray(input).map((entry) => {
      if (typeof entry === "function") return entry(new OverflowMenuBuilder());
      if (entry instanceof OverflowMenuBuilder) return entry;
      return new OverflowMenuBuilder(entry);
    });
    return this.addComponents(...menus);
  }

  /** Removes, replaces, or inserts child components at a specific index. */
  public spliceComponents(
    index: number,
    deleteCount: number,
    ...components: (ActionRowChildResolvable | readonly ActionRowChildResolvable[])[]
  ): this {
    const resolved = normalizeRestOrArray(components).map(resolveActionRowChild);
    this._components.splice(index, deleteCount, ...resolved);
    this.validateNesting();
    return this;
  }

  public clearComponents(): this {
    this._components = [];
    return this;
  }

  public clear(): this {
    return this.clearComponents();
  }

  public clone(): this {
    const cloned = new ActionRowBuilder(deepClone(this.data));
    cloned._components = this._components.map((c) => c.clone());
    return cloned as this;
  }

  private validateNesting(): void {
    let buttonCount = 0;
    let selectCount = 0;
    let textInputCount = 0;
    let overflowMenuCount = 0;

    for (const comp of this._components) {
      if (comp instanceof ButtonBuilder) {
        buttonCount++;
      } else if (comp instanceof TextInputBuilder) {
        textInputCount++;
      } else if (comp instanceof OverflowMenuBuilder) {
        overflowMenuCount++;
      } else {
        selectCount++;
      }
    }

    const activeKinds =
      (buttonCount > 0 ? 1 : 0) +
      (selectCount > 0 ? 1 : 0) +
      (textInputCount > 0 ? 1 : 0) +
      (overflowMenuCount > 0 ? 1 : 0);

    if (activeKinds > 1) {
      throw new BuilderError(
        ErrorCode.InvalidNesting,
        "ActionRowBuilder",
        "Cannot mix different component categories (buttons, select menus, overflow menus, text inputs) in the same action row."
      );
    }
    if (buttonCount > Limits.ActionRow.MaxButtons) {
      throw new BuilderError(
        ErrorCode.ExceedsMaxItems,
        "ActionRowBuilder",
        `Action rows can contain at most ${Limits.ActionRow.MaxButtons} buttons.`
      );
    }
    if (selectCount > Limits.ActionRow.MaxSelectMenus) {
      throw new BuilderError(
        ErrorCode.ExceedsMaxItems,
        "ActionRowBuilder",
        `Action rows can contain at most ${Limits.ActionRow.MaxSelectMenus} select menu.`
      );
    }
    if (overflowMenuCount > Limits.ActionRow.MaxOverflowMenus) {
      throw new BuilderError(
        ErrorCode.ExceedsMaxItems,
        "ActionRowBuilder",
        `Action rows can contain at most ${Limits.ActionRow.MaxOverflowMenus} overflow menu.`
      );
    }
    if (textInputCount > 1) {
      throw new BuilderError(
        ErrorCode.ExceedsMaxItems,
        "ActionRowBuilder",
        `Action rows can contain at most 1 text input.`
      );
    }
  }

  public toJSON(validationOverride: boolean = true): Readonly<ActionRowPayload> {
    if (validationOverride) {
      assertRequired(
        this._components.length > 0 ? true : undefined,
        "ActionRowBuilder",
        "components"
      );
      this.validateNesting();
    }

    const serialized = this._components.map((c) => {
      const json = c.toJSON(validationOverride) as ActionRowChildPayload;
      if (validationOverride && json.type === ComponentKind.TextInput && !json.label) {
        throw new BuilderError(
          ErrorCode.MissingRequired,
          "ActionRowBuilder",
          "TextInput inside an ActionRow requires `label` (or wrap it in a LabelBuilder instead)."
        );
      }
      return json;
    });

    return {
      type: ComponentKind.ActionRow,
      components: serialized,
      ...(this.data.id !== undefined && { id: this.data.id }),
    };
  }
}
