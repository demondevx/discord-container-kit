import { ActionRowBuilder } from "../builders/ActionRowBuilder.js";
import { ButtonBuilder } from "../builders/ButtonBuilder.js";
import { ContainerBuilder } from "../builders/ContainerBuilder.js";
import { BuilderError, ErrorCode } from "../errors/index.js";
import { EmojiResolvable, V2MessagePayload, V2ReplyOptions } from "../types/index.js";
import { createV2Message } from "./message.js";

export interface PaginatorButtonConfig {
  label?: string;
  emoji?: EmojiResolvable;
}

export interface PaginatorOptions {
  /** Unique prefix for button `custom_id`s (defaults to a random prefix per paginator). */
  idPrefix?: string;
  /** Include First (`⏮`) and Last (`⏭`) jump buttons alongside Prev/Next. Defaults to `false`. */
  showJumpButtons?: boolean;
  /** Show a disabled `"Page X / Y"` indicator button in the middle. Defaults to `true`. */
  showPageIndicator?: boolean;
  /** Custom formatter for the page indicator button label (default: `(page, total) => "Page ${page} / ${total}"`). */
  formatIndicator?: (currentPageOneBased: number, totalPages: number) => string;
  /** Render the navigation buttons inside the Container (at the bottom) instead of as a separate ActionRow below it. Defaults to `true`. */
  controlsInsideContainer?: boolean;
  /** Wrap around from the last page to the first page instead of disabling Prev/Next at boundaries. Defaults to `false`. */
  loop?: boolean;
  /** Custom button labels/emojis. */
  buttons?: {
    first?: PaginatorButtonConfig;
    prev?: PaginatorButtonConfig;
    next?: PaginatorButtonConfig;
    last?: PaginatorButtonConfig;
  };
}

/**
 * Stateful, zero-dependency Components V2 Paginator.
 * Generates ready-to-send Discord V2 payloads for any page index and handles button interactions cleanly.
 *
 * @example
 * ```ts
 * const paginator = new ContainerPaginator([page1, page2, page3], {
 *   showJumpButtons: true,
 * });
 *
 * await interaction.reply(paginator.toReply({ ephemeral: true }));
 * ```
 */
export class ContainerPaginator {
  private readonly pages: ContainerBuilder[];
  private readonly options: Required<
    Pick<
      PaginatorOptions,
      "idPrefix" | "showJumpButtons" | "showPageIndicator" | "controlsInsideContainer" | "loop"
    >
  > &
    PaginatorOptions;
  private currentIndex = 0;

  constructor(pages: readonly ContainerBuilder[], options: PaginatorOptions = {}) {
    if (!Array.isArray(pages) || pages.length === 0) {
      throw new BuilderError(
        ErrorCode.MissingRequired,
        "ContainerPaginator",
        "Paginator requires at least 1 ContainerBuilder page."
      );
    }

    this.pages = pages.map((p) => p.clone());
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    this.options = {
      idPrefix: options.idPrefix ?? `dck_pg_${randomSuffix}`,
      showJumpButtons: options.showJumpButtons ?? false,
      showPageIndicator: options.showPageIndicator ?? true,
      controlsInsideContainer: options.controlsInsideContainer ?? true,
      loop: options.loop ?? false,
      ...options,
    };
  }

  public get totalPages(): number {
    return this.pages.length;
  }

  public get index(): number {
    return this.currentIndex;
  }

  public get customIds(): {
    first: string;
    prev: string;
    indicator: string;
    next: string;
    last: string;
  } {
    const p = this.options.idPrefix;
    return {
      first: `${p}:first`,
      prev: `${p}:prev`,
      indicator: `${p}:indicator`,
      next: `${p}:next`,
      last: `${p}:last`,
    };
  }

  /** Moves to a specific 0-based page index and returns `this`. */
  public setPage(index: number): this {
    if (index < 0 || index >= this.pages.length) {
      throw new BuilderError(
        ErrorCode.OutOfRange,
        "ContainerPaginator",
        `Page index ${index} is out of bounds (0 - ${this.pages.length - 1}).`
      );
    }
    this.currentIndex = index;
    return this;
  }

  /** Advances to the next page and returns the new index. */
  public next(): number {
    if (this.currentIndex < this.pages.length - 1) {
      this.currentIndex += 1;
    } else if (this.options.loop) {
      this.currentIndex = 0;
    }
    return this.currentIndex;
  }

  /** Moves to the previous page and returns the new index. */
  public previous(): number {
    if (this.currentIndex > 0) {
      this.currentIndex -= 1;
    } else if (this.options.loop) {
      this.currentIndex = this.pages.length - 1;
    }
    return this.currentIndex;
  }

  /** Checks whether a button `customId` belongs to this paginator instance. */
  public ownsCustomId(customId: string): boolean {
    return customId.startsWith(`${this.options.idPrefix}:`);
  }

  /**
   * Updates `currentIndex` according to a clicked button's `customId` (`first`, `prev`, `next`, `last`).
   * Returns `true` if the `customId` matched a navigation button, or `false` otherwise.
   */
  public handleAction(customId: string): boolean {
    const ids = this.customIds;
    switch (customId) {
      case ids.first:
        this.currentIndex = 0;
        return true;
      case ids.prev:
        this.previous();
        return true;
      case ids.next:
        this.next();
        return true;
      case ids.last:
        this.currentIndex = this.pages.length - 1;
        return true;
      default:
        return false;
    }
  }

  /** Builds the navigation `ActionRowBuilder` for a given 0-based page index. */
  public buildControlsRow(pageIndex: number = this.currentIndex): ActionRowBuilder {
    const total = this.pages.length;
    const isFirst = pageIndex === 0;
    const isLast = pageIndex === total - 1;
    const disablePrev = total <= 1 || (!this.options.loop && isFirst);
    const disableNext = total <= 1 || (!this.options.loop && isLast);
    const ids = this.customIds;

    const buttons: ButtonBuilder[] = [];

    if (this.options.showJumpButtons) {
      const firstCfg = this.options.buttons?.first;
      const firstBtn = ButtonBuilder.secondary(
        ids.first,
        firstCfg?.label,
        firstCfg?.emoji ?? (firstCfg?.label ? undefined : "⏮️")
      ).disabled(disablePrev);
      buttons.push(firstBtn);
    }

    const prevCfg = this.options.buttons?.prev;
    const prevBtn = ButtonBuilder.secondary(
      ids.prev,
      prevCfg?.label ?? (prevCfg?.emoji ? undefined : "Previous"),
      prevCfg?.emoji ?? "◀️"
    ).disabled(disablePrev);
    buttons.push(prevBtn);

    if (this.options.showPageIndicator) {
      const text = this.options.formatIndicator
        ? this.options.formatIndicator(pageIndex + 1, total)
        : `Page ${pageIndex + 1} / ${total}`;
      buttons.push(ButtonBuilder.secondary(ids.indicator, text).disabled(true));
    }

    const nextCfg = this.options.buttons?.next;
    const nextBtn = ButtonBuilder.secondary(
      ids.next,
      nextCfg?.label ?? (nextCfg?.emoji ? undefined : "Next"),
      nextCfg?.emoji ?? "▶️"
    ).disabled(disableNext);
    buttons.push(nextBtn);

    if (this.options.showJumpButtons) {
      const lastCfg = this.options.buttons?.last;
      const lastBtn = ButtonBuilder.secondary(
        ids.last,
        lastCfg?.label,
        lastCfg?.emoji ?? (lastCfg?.label ? undefined : "⏭️")
      ).disabled(disableNext);
      buttons.push(lastBtn);
    }

    return new ActionRowBuilder().addComponents(...buttons);
  }

  /**
   * Builds the V2 message/reply payload for a specific page (defaults to the current page).
   */
  public getPagePayload(
    pageIndex: number = this.currentIndex,
    replyOptions?: V2ReplyOptions
  ): V2MessagePayload {
    if (pageIndex < 0 || pageIndex >= this.pages.length) {
      throw new BuilderError(
        ErrorCode.OutOfRange,
        "ContainerPaginator",
        `Page index ${pageIndex} is out of bounds (0 - ${this.pages.length - 1}).`
      );
    }

    const pageClone = this.pages[pageIndex].clone();
    if (this.pages.length === 1 && !this.options.showPageIndicator) {
      return createV2Message(pageClone, replyOptions);
    }

    const controls = this.buildControlsRow(pageIndex);

    if (this.options.controlsInsideContainer) {
      pageClone.addComponents(controls);
      return createV2Message(pageClone, replyOptions);
    }

    return createV2Message([pageClone, controls], replyOptions);
  }

  /** Alias for `getPagePayload(this.index, options)` — pass directly to `interaction.reply(...)`. */
  public toReply(options?: V2ReplyOptions): V2MessagePayload {
    return this.getPagePayload(this.currentIndex, options);
  }

  /** Alias for `getPagePayload(this.index)` — pass directly to `interaction.update(...)` or `interaction.editReply(...)`. */
  public toUpdate(options?: Omit<V2ReplyOptions, "ephemeral">): V2MessagePayload {
    return this.getPagePayload(this.currentIndex, options);
  }
}

export interface DiscordLikeButtonInteraction {
  customId: string;
  user: { id: string };
  update(payload: unknown): Promise<unknown>;
  reply?(payload: unknown): Promise<unknown>;
}

export interface DiscordLikeCollector {
  on(event: "collect", listener: (btnInteraction: DiscordLikeButtonInteraction) => unknown): unknown;
  on(event: "end", listener: () => unknown): unknown;
}

export interface DiscordLikeReplyResponse {
  createMessageComponentCollector?(options: { time?: number }): DiscordLikeCollector;
  resource?: {
    message?: {
      createMessageComponentCollector?(options: { time?: number }): DiscordLikeCollector;
    };
  };
}

export interface DiscordLikeRepliableInteraction {
  user: { id: string };
  deferred?: boolean;
  replied?: boolean;
  reply(payload: unknown): Promise<DiscordLikeReplyResponse | unknown>;
  editReply(payload: unknown): Promise<DiscordLikeReplyResponse | unknown>;
}

export interface PaginateInteractionOptions extends PaginatorOptions, V2ReplyOptions {
  /** Collector timeout in milliseconds (default: `120_000` / 2 minutes). */
  time?: number;
  /** Restrict button clicks to the user who ran the command (default: `true`). */
  authorOnly?: boolean;
  /** Message sent ephemerally if another user clicks a button when `authorOnly: true`. */
  unauthorizedMessage?: string;
  /** Disable navigation buttons automatically when the collector expires (default: `true`). */
  disableOnEnd?: boolean;
}

/**
 * High-level helper that replies to a `discord.js` interaction with paginated V2 Containers
 * and automatically wires up the button collector!
 *
 * @example
 * ```ts
 * await paginate(interaction, [page1, page2, page3], { ephemeral: true, time: 60_000 });
 * ```
 */
export async function paginate(
  interaction: DiscordLikeRepliableInteraction,
  pages: readonly ContainerBuilder[],
  options: PaginateInteractionOptions = {}
): Promise<ContainerPaginator> {
  const paginator = new ContainerPaginator(pages, options);
  const {
    time = 120_000,
    authorOnly = true,
    unauthorizedMessage = "Only the user who ran this command can turn pages.",
    disableOnEnd = true,
    ephemeral,
    silent,
    files,
    allowedMentions,
  } = options;

  const initialPayload = paginator.toReply({
    ephemeral,
    silent,
    files,
    allowedMentions,
    withResponse: !interaction.deferred && !interaction.replied ? true : undefined,
  });

  const response =
    interaction.deferred || interaction.replied
      ? ((await interaction.editReply(initialPayload)) as DiscordLikeReplyResponse)
      : ((await interaction.reply(initialPayload)) as DiscordLikeReplyResponse);

  const collectorTarget =
    typeof response?.createMessageComponentCollector === "function"
      ? response
      : response?.resource?.message;

  if (collectorTarget && typeof collectorTarget.createMessageComponentCollector === "function") {
    const collector = collectorTarget.createMessageComponentCollector({ time });

    collector.on("collect", async (btn: DiscordLikeButtonInteraction) => {
      if (!paginator.ownsCustomId(btn.customId)) return;

      if (authorOnly && btn.user.id !== interaction.user.id) {
        if (typeof btn.reply === "function") {
          const warnCard = ContainerBuilder.warning("Access Denied", unauthorizedMessage);
          await btn.reply(warnCard.toReply({ ephemeral: true }));
        }
        return;
      }

      if (paginator.handleAction(btn.customId)) {
        await btn.update(paginator.toUpdate({ files, allowedMentions }));
      }
    });

    collector.on("end", async () => {
      if (!disableOnEnd) return;
      try {
        const disabledRow = new ActionRowBuilder().addComponents(
          ...paginator
            .buildControlsRow()
            .toJSON()
            .components.map((b) => new ButtonBuilder(b as import("../types/index.js").ButtonPayload).disabled(true))
        );
        const finalPage = pages[paginator.index].clone();
        if (options.controlsInsideContainer ?? true) {
          finalPage.addComponents(disabledRow);
          await interaction.editReply(createV2Message(finalPage, { files, allowedMentions }));
        } else {
          await interaction.editReply(
            createV2Message([finalPage, disabledRow], { files, allowedMentions })
          );
        }
      } catch {
        // Message may have been deleted or ephemeral token expired — ignore safely
      }
    });
  }

  return paginator;
}
