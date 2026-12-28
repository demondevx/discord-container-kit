export const PACKAGE_NAME = "discord-container-kit";
export const PACKAGE_VERSION = "1.2.0";

export type LogLevel = "debug" | "info" | "warn";

export type LoggerFn = (level: LogLevel, message: string, data?: unknown) => void;

export interface ContainerKitConfig {
  /**
   * When true, builder serialization and helper utilities output diagnostic logs.
   * Defaults to `false` (silent), unless `process.env.DCK_DEBUG === "1"`.
   */
  debug: boolean;
  /**
   * When true, checks the npm registry once in the background on startup and prints
   * a one-time notice if a newer version of `discord-container-kit` is available.
   * Automatically disabled in test/CI environments or when `DCK_NO_UPDATE_CHECK=1`.
   */
  checkUpdates: boolean;
  /**
   * Custom log handler. Defaults to console methods when omitted.
   */
  logger?: LoggerFn;
}

function readEnvFlag(name: string): boolean {
  if (typeof process === "undefined" || !process.env) return false;
  const val = process.env[name];
  return val === "1" || val?.toLowerCase() === "true";
}

function isTestOrCiEnvironment(): boolean {
  if (typeof process === "undefined" || !process.env) return false;
  const env = process.env;
  return Boolean(
    env.NODE_ENV === "test" ||
      env.VITEST ||
      env.JEST_WORKER_ID ||
      env.CI ||
      readEnvFlag("DCK_NO_UPDATE_CHECK")
  );
}

const defaultConfig = (): ContainerKitConfig => ({
  debug: readEnvFlag("DCK_DEBUG"),
  checkUpdates: !isTestOrCiEnvironment(),
  logger: undefined,
});

let currentConfig: ContainerKitConfig = defaultConfig();

/**
 * Updates global `discord-container-kit` settings (debug logging, update checks, custom logger).
 *
 * @example
 * ```ts
 * import { configure } from "discord-container-kit";
 *
 * configure({
 *   debug: true,        // Enable debug output in console
 *   checkUpdates: true, // Warn if package is outdated
 * });
 * ```
 */
export function configure(options: Partial<ContainerKitConfig>): Readonly<ContainerKitConfig> {
  currentConfig = {
    ...currentConfig,
    ...options,
  };
  return getConfig();
}

/**
 * Quickly enables or disables debug logging globally.
 *
 * @example
 * ```ts
 * import { setDebug } from "discord-container-kit";
 * setDebug(true);
 * ```
 */
export function setDebug(enabled: boolean): void {
  currentConfig.debug = enabled;
}

/**
 * Returns a snapshot of the active configuration.
 */
export function getConfig(): Readonly<ContainerKitConfig> {
  return { ...currentConfig };
}

/**
 * Resets configuration back to environment defaults.
 */
export function resetConfig(): void {
  currentConfig = defaultConfig();
}

/**
 * Internal helper for emitting logs through the configured logger or console.
 */
export function emitLog(level: LogLevel, message: string, data?: unknown): void {
  if (currentConfig.logger) {
    currentConfig.logger(level, message, data);
    return;
  }

  const prefix = `[${PACKAGE_NAME}${level === "debug" ? ":debug" : ""}]`;
  if (level === "warn") {
    if (data !== undefined) {
      console.warn(`${prefix} ${message}`, data);
    } else {
      console.warn(`${prefix} ${message}`);
    }
  } else if (level === "debug") {
    if (data !== undefined) {
      console.debug(`${prefix} ${message}`, data);
    } else {
      console.debug(`${prefix} ${message}`);
    }
  } else {
    if (data !== undefined) {
      console.info(`${prefix} ${message}`, data);
    } else {
      console.info(`${prefix} ${message}`);
    }
  }
}

/**
 * Emits a debug log ONLY when `debug: true` is active in configuration.
 */
export function emitDebug(builderName: string, message: string, data?: unknown): void {
  if (!currentConfig.debug) return;
  emitLog("debug", `${builderName}: ${message}`, data);
}

/**
 * Compares two semantic version strings (e.g. "1.0.4" vs "1.1.0").
 * Returns -1 if a < b, 0 if a === b, 1 if a > b.
 */
export function compareSemver(a: string, b: string): -1 | 0 | 1 {
  const clean = (v: string) =>
    v
      .replace(/^v/i, "")
      .split("-")[0]
      .split(".")
      .map((part) => Number.parseInt(part, 10) || 0);

  const [aMaj = 0, aMin = 0, aPat = 0] = clean(a);
  const [bMaj = 0, bMin = 0, bPat = 0] = clean(b);

  if (aMaj !== bMaj) return aMaj < bMaj ? -1 : 1;
  if (aMin !== bMin) return aMin < bMin ? -1 : 1;
  if (aPat !== bPat) return aPat < bPat ? -1 : 1;
  return 0;
}

export interface UpdateCheckResult {
  current: string;
  latest: string;
  outdated: boolean;
}

export interface CheckForUpdatesOptions {
  /** Run even if `checkUpdates` is disabled or already ran once in this process. */
  force?: boolean;
  /** Suppress printing the console warning when outdated. */
  silent?: boolean;
  /** Optional custom fetch implementation (useful for testing or proxies). */
  fetchFn?: typeof fetch;
}

let hasCheckedForUpdates = false;

/**
 * Checks the npm registry to see if a newer version of `discord-container-kit` is published.
 * Never throws: network timeouts or offline environments safely return `null`.
 */
export async function checkForUpdates(
  options: CheckForUpdatesOptions = {}
): Promise<UpdateCheckResult | null> {
  if (!options.force) {
    if (hasCheckedForUpdates || !currentConfig.checkUpdates || isTestOrCiEnvironment()) {
      return null;
    }
  }

  hasCheckedForUpdates = true;

  const fetcher = options.fetchFn ?? (typeof globalThis.fetch === "function" ? globalThis.fetch : undefined);
  if (!fetcher) return null;

  try {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : undefined;
    const timeout = controller ? setTimeout(() => controller.abort(), 2500) : undefined;
    if (timeout && typeof timeout === "object" && "unref" in timeout) {
      timeout.unref();
    }

    const response = await fetcher(`https://registry.npmjs.org/${PACKAGE_NAME}/latest`, {
      headers: { Accept: "application/json" },
      ...(controller ? { signal: controller.signal } : {}),
    });

    if (timeout) clearTimeout(timeout);
    if (!response.ok) return null;

    const body = (await response.json()) as { version?: unknown };
    if (typeof body?.version !== "string") return null;

    const latest = body.version;
    const outdated = compareSemver(PACKAGE_VERSION, latest) < 0;

    if (outdated && !options.silent) {
      emitLog(
        "warn",
        `New version available: v${PACKAGE_VERSION} -> v${latest}! Run "npm i ${PACKAGE_NAME}@latest" to update. (Disable this check via configure({ checkUpdates: false }) or DCK_NO_UPDATE_CHECK=1)`
      );
    }

    return { current: PACKAGE_VERSION, latest, outdated };
  } catch {
    return null;
  }
}

/**
 * Schedules a single non-blocking update check shortly after startup so user code has
 * time to call `configure({ checkUpdates: false })` synchronously at entry if desired.
 */
export function scheduleStartupUpdateCheck(): void {
  if (isTestOrCiEnvironment() || !currentConfig.checkUpdates) return;

  const timer = setTimeout(() => {
    void checkForUpdates();
  }, 1500);

  if (timer && typeof timer === "object" && "unref" in timer) {
    timer.unref();
  }
}
