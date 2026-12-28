import { ComponentKind, ChannelSelectPayload } from "../types/index.js";
import { AutoSelectBuilder } from "./AutoSelectBuilder.js";
import { deepClone } from "../internal/clone.js";

/**
 * Builder for Channel Select components (Type 8).
 */
export class ChannelSelectBuilder extends AutoSelectBuilder<ChannelSelectPayload> {
  constructor(data?: Partial<ChannelSelectPayload> | string) {
    if (typeof data === "string") {
      super({ type: ComponentKind.ChannelSelect });
      this.setCustomId(data);
    } else {
      super({ type: ComponentKind.ChannelSelect, ...data });
    }
  }

  /** Restricts selectable channels to specific `ChannelKind` integers (e.g. `ChannelKind.GuildText`). */
  public setChannelTypes(...types: number[]): this {
    this.data.channel_types = types;
    return this;
  }

  /** Alias for `setChannelTypes` */
  public channelTypes(...types: number[]): this {
    return this.setChannelTypes(...types);
  }

  /** Pre-selects specific channel snowflake IDs. */
  public defaultChannels(...channelIds: string[]): this {
    return this.setDefaultValues(...channelIds.map((id) => ({ id, type: "channel" as const })));
  }

  public clone(): this {
    const cloned = new ChannelSelectBuilder(deepClone(this.data)) as this;
    this.copyDefaultValuesTo(cloned);
    return cloned;
  }

  public toJSON(validationOverride: boolean = true): Readonly<ChannelSelectPayload> {
    return {
      type: ComponentKind.ChannelSelect,
      ...this.getBasePayload(validationOverride),
      ...(this.data.channel_types !== undefined && { channel_types: [...this.data.channel_types] }),
    } as ChannelSelectPayload;
  }
}
