import { emitLog } from "../config/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";

/**
 * Base class for all `discord-container-kit` builders.
 * Enforces the internal data structure, optional component `id`, `.clearId()`, `.debug()`, and `.toJSON()` contract.
 */
export abstract class BaseBuilder<PayloadType extends { id?: number }> {
  /** Underlying component data object (readable for inspection, matching discord.js builders). */
  public readonly data: Partial<PayloadType>;

  constructor(data: Partial<PayloadType> = {}) {
    this.data = { ...data };
  }

  /**
   * Sets an optional unique integer identifier for this component (Discord Components V2 spec).
   */
  public setId(id: number): this {
    if (!Number.isInteger(id) || id < 0) {
      throw new BuilderError(
        ErrorCode.OutOfRange,
        this.constructor.name,
        `id must be a non-negative integer (got ${id}).`
      );
    }
    this.data.id = id;
    return this;
  }

  /** Alias for `setId` */
  public id(id: number): this {
    return this.setId(id);
  }

  /**
   * Clears any explicitly assigned component `id`, reverting back to Discord's default sequential ID.
   */
  public clearId(): this {
    delete this.data.id;
    return this;
  }

  /**
   * Prints a formatted JSON snapshot of this builder to the logger/console for quick debugging
   * without breaking method chaining.
   */
  public debug(label?: string): this {
    const json = this.toJSON(false);
    const header = label
      ? `${this.constructor.name} (${label})`
      : this.constructor.name;
    emitLog("info", `${header}:\n${JSON.stringify(json, null, 2)}`);
    return this;
  }

  /**
   * Validates the builder's state and returns the finalized Discord API payload.
   * Pass `validationOverride = false` to serialize draft/incomplete payloads without throwing.
   */
  public abstract toJSON(validationOverride?: boolean): Readonly<PayloadType>;

  /**
   * Returns a deep copy of this builder.
   */
  public abstract clone(): this;
}
