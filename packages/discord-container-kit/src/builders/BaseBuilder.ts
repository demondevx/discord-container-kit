import { emitLog } from "../config/index.js";
import { BuilderError, ErrorCode } from "../errors/index.js";

/**
 * Base class for all `discord-container-kit` builders.
 * Enforces the internal data structure, optional component `id`, `.debug()`, and `.toJSON()` contract.
 */
export abstract class BaseBuilder<PayloadType extends { id?: number }> {
  protected readonly data: Partial<PayloadType>;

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
   * Prints a formatted JSON snapshot of this builder to the logger/console for quick debugging
   * without breaking method chaining.
   *
   * @example
   * ```ts
   * const reply = new Container().text("Hello").debug("Greeting Card").toReply();
   * ```
   */
  public debug(label?: string): this {
    const json = this.toJSON();
    const header = label
      ? `${this.constructor.name} (${label})`
      : this.constructor.name;
    emitLog("info", `${header}:\n${JSON.stringify(json, null, 2)}`);
    return this;
  }

  /**
   * Validates the builder's state and returns the finalized Discord API payload.
   */
  public abstract toJSON(): Readonly<PayloadType>;

  /**
   * Returns a deep copy of this builder.
   */
  public abstract clone(): this;
}
