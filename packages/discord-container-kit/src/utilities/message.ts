import { emitDebug } from "../config/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import {
  AnyComponentPayload,
  ComponentKind,
  MessageTopLevelPayload,
  V2MessageFlags,
  V2MessageOptions,
  V2MessagePayload,
  V2ReplyOptions,
} from "../types/index.js";
import { Limits } from "../validation/index.js";

export interface JSONEncodableComponent<T extends MessageTopLevelPayload = MessageTopLevelPayload> {
  toJSON(): Readonly<T>;
}

export type TopLevelResolvable = MessageTopLevelPayload | JSONEncodableComponent;

/**
 * Resolves the Discord bitfield flags for a Components V2 message or interaction reply.
 */
export function resolveV2Flags(options?: V2ReplyOptions): number {
  let flags = V2MessageFlags.IsComponentsV2;
  if (options?.flags !== undefined) {
    flags |= options.flags;
  }
  if (options?.ephemeral) {
    flags |= V2MessageFlags.Ephemeral;
  }
  if (options?.silent) {
    flags |= V2MessageFlags.SuppressNotifications;
  }
  return flags;
}

/**
 * Counts the total number of nested components and total TextDisplay characters
 * across a top-level Components V2 payload array (including Collapsible and OverflowMenu trees).
 */
export function inspectPayloadMetrics(components: readonly AnyComponentPayload[]): {
  totalComponents: number;
  totalTextLength: number;
} {
  let totalComponents = 0;
  let totalTextLength = 0;

  const visit = (comp: AnyComponentPayload): void => {
    totalComponents += 1;

    switch (comp.type) {
      case ComponentKind.TextDisplay:
        totalTextLength += comp.content.length;
        break;
      case ComponentKind.Container:
        for (const child of comp.components) {
          visit(child);
        }
        break;
      case ComponentKind.Section:
        for (const text of comp.components) {
          visit(text);
        }
        if (comp.accessory) {
          visit(comp.accessory);
        }
        break;
      case ComponentKind.ActionRow:
        for (const child of comp.components) {
          visit(child);
        }
        break;
      case ComponentKind.Collapsible:
        for (const item of comp.items) {
          for (const child of item.components) {
            visit(child);
          }
        }
        break;
      case ComponentKind.OverflowMenu:
        for (const group of comp.groups) {
          for (const action of group.components) {
            visit(action);
          }
        }
        break;
      default:
        break;
    }
  };

  for (const top of components) {
    visit(top);
  }

  return { totalComponents, totalTextLength };
}

/**
 * Creates a ready-to-send Discord.js / Discord API Components V2 message or reply payload
 * from one or more top-level V2 components (`Container`, `Collapsible`, `TextDisplay`, `Separator`, `ActionRow`, etc.).
 */
export function createV2Message(
  components: TopLevelResolvable | readonly TopLevelResolvable[],
  options?: V2ReplyOptions
): V2MessagePayload {
  const list = Array.isArray(components) ? components : [components];

  if (list.length === 0) {
    throw new BuilderError(
      ErrorCode.MissingRequired,
      "createV2Message",
      "At least 1 top-level component is required."
    );
  }

  if (list.length > Limits.Message.MaxTopLevelComponents) {
    throw new BuilderError(
      ErrorCode.ExceedsMaxItems,
      "createV2Message",
      `Messages can contain at most ${Limits.Message.MaxTopLevelComponents} top-level components (got ${list.length}).`
    );
  }

  const serialized: MessageTopLevelPayload[] = list.map((item) =>
    typeof (item as JSONEncodableComponent)?.toJSON === "function"
      ? ((item as JSONEncodableComponent).toJSON() as MessageTopLevelPayload)
      : (item as MessageTopLevelPayload)
  );

  const metrics = inspectPayloadMetrics(serialized);

  if (metrics.totalComponents > Limits.Message.MaxTotalComponents) {
    throw new BuilderError(
      ErrorCode.ExceedsMaxItems,
      "createV2Message",
      `Total components across message (${metrics.totalComponents}) exceeds Discord's limit of ${Limits.Message.MaxTotalComponents}.`
    );
  }

  if (metrics.totalTextLength > Limits.Message.MaxTotalTextLength) {
    throw new BuilderError(
      ErrorCode.ExceedsMaxLength,
      "createV2Message",
      `Total TextDisplay character count (${metrics.totalTextLength}) exceeds Discord's limit of ${Limits.Message.MaxTotalTextLength}.`
    );
  }

  const flags = resolveV2Flags(options);

  const payload: V2MessagePayload = {
    flags,
    components: serialized,
    ...(options?.files !== undefined && { files: options.files }),
    ...(options?.allowedMentions !== undefined && { allowedMentions: options.allowedMentions }),
    ...(options?.withResponse !== undefined && { withResponse: options.withResponse }),
  };

  emitDebug(
    "createV2Message",
    `Built V2 payload (${serialized.length} top-level, ${metrics.totalComponents} total components, ${metrics.totalTextLength} chars, flags=${flags})`
  );

  return payload;
}

export type { V2MessageOptions, V2ReplyOptions, V2MessagePayload };
