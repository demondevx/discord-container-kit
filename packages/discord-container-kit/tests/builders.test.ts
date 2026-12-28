import { describe, it, expect, vi, afterEach } from "vitest";
import {
  EmbedBuilder,
  ContainerBuilder as DjsContainerBuilder,
  MessageFlags as DjsMessageFlags,
} from "discord.js";
import type { DiscordLikeButtonInteraction } from "../src/index.js";
import {
  Container,
  ContainerBuilder,
  Section,
  TextDisplay,
  Button,
  ActionRow,
  Separator,
  Thumbnail,
  MediaGallery,
  MediaGalleryItem,
  File,
  StringSelect,
  StringSelectOption,
  UserSelect,
  RoleSelect,
  MentionableSelect,
  ChannelSelect,
  Modal,
  Label,
  TextInput,
  FileUpload,
  RadioGroup,
  CheckboxGroup,
  Checkbox,
  ColorPicker,
  Collapsible,
  CollapsibleItem,
  OverflowMenu,
  OverflowMenuGroup,
  MenuActionItem,
  DefaultMenuActionItemBuilder,
  DangerMenuActionItemBuilder,
  LinkMenuActionItemBuilder,
  ContainerPaginator,
  paginate,
  createV2Message,
  parseColor,
  parseEmoji,
  configure,
  setDebug,
  resetConfig,
  checkForUpdates,
  compareSemver,
  ComponentKind,
  MenuActionItemVariant,
  ChannelKind,
  V2MessageFlags,
  BuilderError,
  PACKAGE_VERSION,
} from "../src/index.js";

afterEach(() => {
  resetConfig();
  vi.restoreAllMocks();
});

describe("Console hygiene & configurable debug logging", () => {
  it("produces ZERO console output by default when building and serializing", () => {
    const logSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    const debugSpy = vi.spyOn(console, "debug").mockImplementation(() => {});
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const container = new Container()
      .accent("blurple")
      .section("## Quiet Mode", "https://example.com/avatar.png")
      .divider()
      .buttons(Button.primary("ok", "OK", "✅"));

    const payload = container.toReply({ ephemeral: true });
    expect(payload.flags).toBe(V2MessageFlags.IsComponentsV2 | V2MessageFlags.Ephemeral);

    expect(logSpy).not.toHaveBeenCalled();
    expect(debugSpy).not.toHaveBeenCalled();
    expect(infoSpy).not.toHaveBeenCalled();
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("emits structured debug events when setDebug(true) or configure({ debug: true }) is enabled", () => {
    const captured: Array<{ level: string; message: string }> = [];
    configure({
      debug: true,
      logger: (level, message) => captured.push({ level, message }),
    });

    new Container().text("Diagnostic test").toReply();
    expect(captured.length).toBeGreaterThanOrEqual(2);
    expect(captured.some((e) => e.level === "debug" && e.message.includes("ContainerBuilder"))).toBe(
      true
    );

    setDebug(false);
    captured.length = 0;
    new Container().text("Silent again").toReply();
    expect(captured).toHaveLength(0);
  });

  it("supports .debug() inline inspection without breaking chaining", () => {
    const messages: string[] = [];
    configure({
      logger: (_level, message) => messages.push(message),
    });

    const json = new Container().text("Chain me").debug("TestCard").toJSON();
    expect(json.type).toBe(ComponentKind.Container);
    expect(messages).toHaveLength(1);
    expect(messages[0]).toContain("ContainerBuilder (TestCard)");
    expect(messages[0]).toContain('"Chain me"');
  });
});

describe("Version update notifier", () => {
  it("compares semantic versions accurately", () => {
    expect(compareSemver("1.0.4", "1.1.0")).toBe(-1);
    expect(compareSemver("1.1.0", "1.1.0")).toBe(0);
    expect(compareSemver("2.0.0", "1.9.9")).toBe(1);
    expect(compareSemver("v1.1.0", "1.1.1")).toBe(-1);
  });

  it("warns cleanly when a newer version exists on npm", async () => {
    const warnings: string[] = [];
    configure({
      logger: (level, msg) => {
        if (level === "warn") warnings.push(msg);
      },
    });

    const fakeFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ version: "99.0.0" }),
    }) as unknown as typeof fetch;

    const result = await checkForUpdates({ force: true, fetchFn: fakeFetch });
    expect(result).toEqual({
      current: PACKAGE_VERSION,
      latest: "99.0.0",
      outdated: true,
    });
    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain("99.0.0");
  });

  it("stays silent when already on the latest version or offline", async () => {
    const warnings: string[] = [];
    configure({
      logger: (level, msg) => {
        if (level === "warn") warnings.push(msg);
      },
    });

    const upToDateFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ version: PACKAGE_VERSION }),
    }) as unknown as typeof fetch;

    const res1 = await checkForUpdates({ force: true, fetchFn: upToDateFetch });
    expect(res1?.outdated).toBe(false);
    expect(warnings).toHaveLength(0);

    const offlineFetch = vi.fn().mockRejectedValue(new Error("offline")) as unknown as typeof fetch;
    const res2 = await checkForUpdates({ force: true, fetchFn: offlineFetch });
    expect(res2).toBeNull();
    expect(warnings).toHaveLength(0);
  });
});

describe("Color & Emoji utilities", () => {
  it("parses named colors, hex codes, 3-char hex, RGB tuples, integers, and random", () => {
    expect(parseColor("blurple", "Test")).toBe(0x5865f2);
    expect(parseColor("gray", "Test")).toBe(parseColor("grey", "Test"));
    expect(parseColor("dark_but_not_black", "Test")).toBe(0x2c2f33);
    expect(parseColor("#FF0000", "Test")).toBe(0xff0000);
    expect(parseColor("0x00FF00", "Test")).toBe(0x00ff00);
    expect(parseColor("#F00", "Test")).toBe(0xff0000);
    expect(parseColor([88, 101, 242], "Test")).toBe(0x5865f2);

    const rnd = parseColor("random", "Test");
    expect(rnd).toBeGreaterThanOrEqual(0);
    expect(rnd).toBeLessThanOrEqual(0xffffff);

    expect(() => parseColor("not-a-real-color", "Test")).toThrow(BuilderError);
    expect(() => parseColor([300, 0, 0], "Test")).toThrow(BuilderError);
  });

  it("parses Unicode, static custom, animated custom, shorthand, and snowflake emojis", () => {
    expect(parseEmoji("🔥")).toEqual({ name: "🔥" });
    expect(parseEmoji("<:verified:123456789012345678>")).toEqual({
      id: "123456789012345678",
      name: "verified",
    });
    expect(parseEmoji("<a:party:123456789012345678>")).toEqual({
      id: "123456789012345678",
      name: "party",
      animated: true,
    });
    expect(parseEmoji("a:wave:123456789012345678")).toEqual({
      id: "123456789012345678",
      name: "wave",
      animated: true,
    });
    expect(parseEmoji("123456789012345678")).toEqual({ id: "123456789012345678" });
    expect(() => parseEmoji("   ")).toThrow(BuilderError);
  });
});

describe("ContainerBuilder — Full V2 component coverage & fluent API", () => {
  it("builds a rich container with every V2 child component type and round-trips via JSON", () => {
    const card = new Container()
      .id(10)
      .setColor("emerald")
      .spoiler(false)
      .heading("Server Dashboard", 1)
      .section(["### Member Stats", "**Online:** 142"], {
        thumbnail: {
          url: "https://example.com/icon.png",
          description: "Server Icon",
        },
      })
      .divider("small")
      .gallery(
        "https://example.com/banner1.png",
        { url: "https://example.com/banner2.png", description: "Banner 2", spoiler: true }
      )
      .file("audit-log.txt")
      .stringSelect("dash_category", [
        { label: "Overview", value: "overview", emoji: "📊", default: true },
        { label: "Security", value: "security", emoji: "<:shield:123456789012345678>" },
      ], { placeholder: "Jump to section..." })
      .channelSelect("log_channel", {
        placeholder: "Pick log channel",
        channelTypes: [ChannelKind.GuildText],
        defaultChannels: ["987654321098765432"],
      })
      .buttons(
        Button.primary("refresh", "Refresh", "🔄"),
        Button.link("https://example.com", "Docs")
      )
      .space("large")
      .footer("Updated just now");

    const json = card.toJSON();
    expect(json.type).toBe(ComponentKind.Container);
    expect(json.id).toBe(10);
    expect(json.components).toHaveLength(10);

    // Round-trip hydration from JSON
    const hydrated = new ContainerBuilder(json);
    expect(hydrated.toJSON()).toEqual(json);

    // Deep clone isolation
    const cloned = card.clone().setColor("red");
    expect(cloned.toJSON().accent_color).not.toBe(card.toJSON().accent_color);
  });

  it("supports all 5 Select Menu types (String, User, Role, Mentionable, Channel)", () => {
    const c = new Container()
      .stringSelect("s1", [new StringSelectOption({ label: "One", value: "1" })])
      .userSelect("s2", { defaultUsers: ["111111111111111111"] })
      .roleSelect("s3", { defaultRoles: ["222222222222222222"] })
      .mentionableSelect("s4", {
        defaultUsers: ["111111111111111111"],
        defaultRoles: ["222222222222222222"],
      })
      .channelSelect("s5", {
        channelTypes: [ChannelKind.GuildText, ChannelKind.GuildAnnouncement],
        defaultChannels: ["333333333333333333"],
      });

    const json = c.toJSON();
    expect(json.components).toHaveLength(5);
    const types = json.components.map((row) =>
      row.type === ComponentKind.ActionRow ? row.components[0].type : -1
    );
    expect(types).toEqual([
      ComponentKind.StringSelect,
      ComponentKind.UserSelect,
      ComponentKind.RoleSelect,
      ComponentKind.MentionableSelect,
      ComponentKind.ChannelSelect,
    ]);

    // Also test standalone select builders
    expect(new UserSelect("u").defaultUsers("111111111111111111").toJSON().type).toBe(
      ComponentKind.UserSelect
    );
    expect(new RoleSelect("r").defaultRoles("222222222222222222").toJSON().type).toBe(
      ComponentKind.RoleSelect
    );
    expect(new MentionableSelect("m").toJSON().type).toBe(ComponentKind.MentionableSelect);
    expect(new ChannelSelect("c").toJSON().type).toBe(ComponentKind.ChannelSelect);
    expect(new StringSelect("str").add({ label: "A", value: "a" }).toJSON().type).toBe(
      ComponentKind.StringSelect
    );
  });

  it("auto-chunks >5 buttons into multiple ActionRows and supports conditional .when()", () => {
    const sixButtons = Array.from({ length: 6 }, (_, i) =>
      Button.secondary(`btn_${i}`, `Btn ${i}`)
    );

    const container = new Container()
      .buttons(...sixButtons)
      .when(true, (c) => c.text("Visible for admins"))
      .when(false, (c) => c.text("Hidden"));

    const json = container.toJSON();
    expect(json.components).toHaveLength(3); // 2 ActionRows (5 + 1) + 1 TextDisplay
  });

  it("retains 100% backward compatibility with v1.0.x builder syntax", () => {
    const legacy = new Container()
      .accent("#FF0000")
      .add(
        new Section()
          .add(new TextDisplay().content("Hello world"))
          .setAccessory(new Thumbnail("https://example.com/thumb.png")),
        new Separator().small().divider(true),
        new MediaGallery().add(new MediaGalleryItem("https://example.com/pic.png")),
        new File("attachment://data.json"),
        new ActionRow().add(new Button().primary("btn_1", "Click"))
      );

    const json = legacy.toJSON();
    expect(json.accent_color).toBe(0xff0000);
    expect(json.components).toHaveLength(5);
  });

  it("enforces ActionRow and Container validation rules", () => {
    expect(() => new Container().toJSON()).toThrow(BuilderError);

    expect(() => {
      const row = new ActionRow();
      row.add(Button.primary("b1", "1"));
      row.addComponents(
        Button.primary("b2", "2"),
        Button.primary("b3", "3"),
        Button.primary("b4", "4"),
        Button.primary("b5", "5"),
        Button.primary("b6", "6")
      );
    }).toThrow(BuilderError);
  });
});

describe("Presets, Reply Helpers & Embed-to-Container Migrator", () => {
  it("creates styled alert presets and reply/update/message payloads", () => {
    const ok = Container.success("Saved", "Changes applied.");
    const err = Container.error("Failed", "Missing permissions.");
    const warn = Container.warn("Careful", "Rate limit approaching.");
    const info = Container.info("Tip", "Use slash commands.");

    expect(ok.toReply({ ephemeral: true }).flags).toBe(32768 | 64);
    expect(err.toReply({ silent: true }).flags).toBe(32768 | 4096);
    expect(warn.toUpdate().flags).toBe(32768);
    expect(info.toMessage().components).toHaveLength(1);

    const combined = createV2Message([ok, err]);
    expect(combined.components).toHaveLength(2);
  });

  it("converts a discord.js EmbedBuilder into a valid Components V2 Container", () => {
    const embed = new EmbedBuilder()
      .setColor(0x5865f2)
      .setAuthor({ name: "Demondev_", url: "https://github.com/demondevx" })
      .setTitle("Release Notes v1.1.0")
      .setURL("https://npmjs.com/package/discord-container-kit")
      .setDescription("Fluent shorthands and zero console noise!")
      .setThumbnail("https://example.com/thumb.png")
      .addFields(
        { name: "Dependencies", value: "0", inline: true },
        { name: "Components", value: "All V2 + Modals V2", inline: true }
      )
      .setImage("https://example.com/release-banner.png")
      .setFooter({ text: "discord-container-kit" })
      .setTimestamp(new Date("2026-11-29T00:00:00Z"));

    const migrated = Container.fromEmbed(embed);
    const json = migrated.toJSON();

    expect(json.type).toBe(ComponentKind.Container);
    expect(json.accent_color).toBe(0x5865f2);
    expect(json.components.length).toBeLessThanOrEqual(10);
    expect(json.components[0].type).toBe(ComponentKind.Section); // Header + Thumbnail
  });
});

describe("Components V2 Pagination", () => {
  it("navigates pages and handles collector interactions end-to-end", async () => {
    const pages = [
      new Container().accent("blurple").text("## Page 1"),
      new Container().accent("green").text("## Page 2"),
      new Container().accent("gold").text("## Page 3"),
    ];

    let collectHandler: ((btn: DiscordLikeButtonInteraction) => Promise<void>) | undefined;
    let endHandler: (() => Promise<void>) | undefined;

    const mockInteraction = {
      user: { id: "author_1" },
      reply: vi.fn().mockResolvedValue({
        createMessageComponentCollector: () => ({
          on: (event: string, cb: (...args: never[]) => Promise<void>) => {
            if (event === "collect") {
              collectHandler = cb as unknown as (btn: DiscordLikeButtonInteraction) => Promise<void>;
            }
            if (event === "end") {
              endHandler = cb as unknown as () => Promise<void>;
            }
          },
        }),
      }),
      editReply: vi.fn().mockResolvedValue({}),
    };

    const paginator = await paginate(mockInteraction, pages, {
      idPrefix: "test_pg",
      showJumpButtons: true,
      ephemeral: true,
    });

    expect(mockInteraction.reply).toHaveBeenCalledTimes(1);
    expect(paginator.index).toBe(0);

    // Simulate unauthorized user clicking Next
    const strangerReply = vi.fn().mockResolvedValue({});
    await collectHandler?.({
      customId: "test_pg:next",
      user: { id: "stranger_99" },
      update: vi.fn(),
      reply: strangerReply,
    });
    expect(strangerReply).toHaveBeenCalledTimes(1);
    expect(paginator.index).toBe(0);

    // Simulate command author clicking Next & Last
    const authorUpdate = vi.fn().mockResolvedValue({});
    await collectHandler?.({
      customId: "test_pg:next",
      user: { id: "author_1" },
      update: authorUpdate,
    });
    expect(paginator.index).toBe(1);
    expect(authorUpdate).toHaveBeenCalledTimes(1);

    await collectHandler?.({
      customId: "test_pg:last",
      user: { id: "author_1" },
      update: authorUpdate,
    });
    expect(paginator.index).toBe(2);

    // Simulate collector timeout disabling controls
    await endHandler?.();
    expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
  });

  it("supports standalone ContainerPaginator with loop mode", () => {
    const pg = new ContainerPaginator(
      [new Container().text("A"), new Container().text("B")],
      { loop: true, controlsInsideContainer: false }
    );
    expect(pg.toReply().components).toHaveLength(2); // Container + separate ActionRow
    expect(pg.previous()).toBe(1); // Loops to last page
    expect(pg.next()).toBe(0); // Loops back to first page
  });
});

describe("Modals V2 (Label, TextInput, FileUpload, RadioGroup, CheckboxGroup, Checkbox)", () => {
  it("builds a complete Modal V2 with all form component types (18, 19, 21, 22, 23, 4)", () => {
    const modal = new Modal("feedback_modal", "Submit Feedback")
      .shortInput("subject", "Subject", {
        placeholder: "Short summary",
        required: true,
      })
      .fileUpload("attachments", "Screenshots", {
        description: "Upload 1-3 images",
        minValues: 1,
        maxValues: 3,
      })
      .radioGroup(
        "severity",
        "Severity Level",
        [
          { label: "Low", value: "low", default: true },
          { label: "Critical", value: "critical", description: "Production outage" },
        ],
        { description: "How urgent is this?" }
      )
      .checkboxGroup("tags", "Affected Areas", [
        { label: "UI / Containers", value: "ui", default: true },
        { label: "Modals", value: "modals" },
      ])
      .checkbox("follow_up", "Contact Me", {
        description: "Allow staff to DM you about this report",
        default: true,
      });

    const json = modal.toJSON();
    expect(json.custom_id).toBe("feedback_modal");
    expect(json.components).toHaveLength(5);
    expect(json.components[0].type).toBe(ComponentKind.Label);

    // Ensure TextInput inside Label omits legacy `label` property per Discord API spec
    const firstLabel = json.components[0];
    if (firstLabel.type === ComponentKind.Label) {
      expect(firstLabel.component.type).toBe(ComponentKind.TextInput);
      expect("label" in firstLabel.component).toBe(false);
    }

    // Hydrate Modal from JSON and verify equality
    expect(new Modal(json).toJSON()).toEqual(json);

    // Standalone builders check
    expect(new Label("Agree", new Checkbox("chk").checked()).toJSON().type).toBe(
      ComponentKind.Label
    );
    expect(new FileUpload("up").minValues(0).maxValues(2).toJSON().type).toBe(
      ComponentKind.FileUpload
    );
    expect(
      new RadioGroup("rg")
        .add({ label: "A", value: "a" }, { label: "B", value: "b" })
        .toJSON().type
    ).toBe(ComponentKind.RadioGroup);
    expect(
      new CheckboxGroup("cg").add({ label: "X", value: "x" }).toJSON().type
    ).toBe(ComponentKind.CheckboxGroup);
    expect(
      new ActionRow().add(TextInput.short("legacy_id", "Legacy Label")).toJSON().components[0].type
    ).toBe(ComponentKind.TextInput);
  });
});

describe("discord.js v14 native interoperability", () => {
  it("produces payloads accepted directly by discord.js ContainerBuilder and MessageFlags", () => {
    const kitCard = new Container()
      .accent("blurple")
      .heading("Interoperability Check", 2)
      .section("Works natively with discord.js v14!", "https://example.com/avatar.png")
      .divider()
      .buttons(
        Button.primary("act_1", "Primary", "🚀"),
        Button.link("https://discord.js.org", "Docs")
      );

    const reply = kitCard.toReply({ ephemeral: true });
    expect(reply.flags).toBe(DjsMessageFlags.IsComponentsV2 | DjsMessageFlags.Ephemeral);

    // Feed our Container JSON straight into discord.js's own @discordjs/builders validator!
    const parsedByDjs = new DjsContainerBuilder(
      kitCard.toJSON() as unknown as ConstructorParameters<typeof DjsContainerBuilder>[0]
    ).toJSON();

    expect(parsedByDjs.type).toBe(17);
    expect(parsedByDjs.accent_color).toBe(0x5865f2);
    expect(parsedByDjs.components).toHaveLength(4);
  });
});

describe("discord.js 14.29.0 parity — Collapsible, OverflowMenu, ColorPicker & Editing APIs", () => {
  it("builds Collapsible accordions inside Containers and round-trips via JSON", () => {
    const card = new Container()
      .accent("blurple")
      .heading("Server FAQ")
      .collapsible((c) =>
        c
          .item("How do I get roles?", "Visit the Channels & Roles tab!", {
            description: "Role guide",
            expanded: true,
          })
          .item("Support Links", (item) =>
            item
              .text("Need help? Click below.")
              .buttons(Button.link("https://discord.com", "Support"))
          )
      );

    const json = card.toJSON();
    expect(json.components).toHaveLength(2);
    expect(json.components[1].type).toBe(ComponentKind.Collapsible);

    const collapsibleJson = json.components[1];
    if (collapsibleJson.type === ComponentKind.Collapsible) {
      expect(collapsibleJson.items).toHaveLength(2);
      expect(collapsibleJson.items[0].expanded).toBe(true);
      expect(collapsibleJson.items[0].description).toBe("Role guide");
    }

    // Round-trip hydration
    expect(new ContainerBuilder(json).toJSON()).toEqual(json);

    // Splice & clearDescription on Collapsible / CollapsibleItem
    const standalone = new Collapsible()
      .addItems(
        new CollapsibleItem("A").description("Sub A").clearDescription().text("Body A"),
        new CollapsibleItem("B").text("Body B")
      )
      .spliceItems(0, 1, new CollapsibleItem("Replaced").text("New body"));

    expect(standalone.items).toHaveLength(2);
    expect(standalone.toJSON().items[0].label).toBe("Replaced");
    expect(standalone.toJSON().items[0].description).toBeUndefined();

    // Message metrics validate Collapsible top-level & nested components
    const msg = createV2Message([card]);
    expect(msg.flags).toBe(V2MessageFlags.IsComponentsV2);
  });

  it("builds OverflowMenu & MenuActionItems inside Section accessories and ActionRows", () => {
    const modMenu = new OverflowMenu()
      .group("Moderation", (g) =>
        g
          .item("warn_1", "Warn User", { description: "Send a warning DM", emoji: "⚠️" })
          .danger("ban_1", "Ban User", { emoji: "🔨" })
          .link("https://discord.com/terms", "Discord Terms", { emoji: "📜" })
      )
      .addGroups(
        new OverflowMenuGroup("Extra").addComponents([
          new DefaultMenuActionItemBuilder().customId("info_1").label("Inspect"),
          new DangerMenuActionItemBuilder().customId("kick_1").label("Kick"),
          new LinkMenuActionItemBuilder().setURL("https://example.com").label("Logs"),
        ])
      );

    expect(modMenu.groups).toHaveLength(2);
    expect(modMenu.groups[0].components).toHaveLength(3);

    const card = new Container()
      .section("Member Actions", modMenu)
      .overflowMenu(modMenu);

    const json = card.toJSON();
    expect(json.components).toHaveLength(2);

    const sec = json.components[0];
    if (sec.type === ComponentKind.Section) {
      expect(sec.accessory?.type).toBe(ComponentKind.OverflowMenu);
    }

    const row = json.components[1];
    if (row.type === ComponentKind.ActionRow) {
      expect(row.components[0].type).toBe(ComponentKind.OverflowMenu);
    }

    // Round-trip hydration
    expect(new ContainerBuilder(json).toJSON()).toEqual(json);

    // Mixing OverflowMenu and Button in one ActionRow must throw
    expect(() =>
      new ActionRow().addComponents(Button.primary("b", "Btn"), modMenu)
    ).toThrow(BuilderError);

    // Clearers & splicing on OverflowMenu / MenuActionItem
    const action = MenuActionItem.default("a1", "Label", "🔥")
      .description("Desc")
      .clearDescription()
      .clearEmoji();
    expect(action.toJSON().description).toBeUndefined();
    expect(action.toJSON().emoji).toBeUndefined();
    expect(action.toJSON().style).toBe(MenuActionItemVariant.Default);

    modMenu.spliceGroups(1, 1);
    expect(modMenu.groups).toHaveLength(1);
  });

  it("supports spliceComponents, public getters, clear* methods, callbacks, arrays, raw JSON & toJSON(false)", () => {
    const container = new Container()
      .setId(42)
      .clearId()
      .addTextDisplayComponents((t) => t.setContent("First"))
      .addSeparatorComponents((s) => s.large().clearSpacing())
      .addSectionComponents((s) =>
        s
          .addTextDisplayComponents((t) => t.setContent("Original"))
          .spliceTextDisplayComponents(0, 1, "Replaced")
          .setThumbnailAccessory((th) =>
            th.setURL("https://example.com/a.png").description("Alt").clearDescription()
          )
      )
      .addMediaGalleryComponents((g) =>
        g
          .addItems([
            (i) => i.setURL("https://example.com/1.png").description("One").clearDescription(),
            "https://example.com/2.png",
          ])
          .spliceItems(1, 1, "https://example.com/3.png")
      )
      .addFileComponents((f) =>
        f.setFile({ url: "attachment://report.pdf" })
      )
      .addActionRowComponents((r) =>
        r.setComponents([
          Button.primary("b1", "One", "🔥").clearEmoji(),
          Button.secondary("b2", "Two"),
        ])
      )
      .addComponents([{ type: ComponentKind.TextDisplay, content: "Raw JSON child" }]);

    expect(container.data.id).toBeUndefined();
    expect(container.components).toHaveLength(7);

    container.spliceComponents(0, 1, new TextDisplay("Swapped First"));
    const json = container.toJSON();
    expect(json.components[0]).toEqual({ type: ComponentKind.TextDisplay, content: "Swapped First" });

    // File name & size preservation from Discord API responses
    const hydratedFile = new File({
      file: { url: "attachment://log.txt" },
      name: "log.txt",
      size: 2048,
    });
    expect(hydratedFile.name).toBe("log.txt");
    expect(hydratedFile.size).toBe(2048);
    expect(hydratedFile.toJSON().size).toBe(2048);

    // Draft serialization with validationOverride = false
    expect(() => new Container().toJSON()).toThrow(BuilderError);
    expect(new Container().toJSON(false)).toEqual({
      type: ComponentKind.Container,
      components: [],
    });
    expect(new Button().toJSON(false).type).toBe(ComponentKind.Button);
    expect(new Modal().toJSON(false).components).toEqual([]);
  });

  it("supports FileUpload file_types filtering and Modal V2 ColorPicker (Type 28)", () => {
    const upload = new FileUpload("docs_up")
      .setFileTypes("image", ".pdf")
      .addFileTypes(".png");
    expect(upload.toJSON().file_types).toEqual(["image", ".pdf", ".png"]);
    upload.clearFileTypes();
    expect(upload.toJSON().file_types).toBeUndefined();

    // Max 10 file types enforced
    expect(() =>
      new FileUpload("too_many").setFileTypes(
        Array.from({ length: 11 }, (_, i) => `.ext${i}`)
      )
    ).toThrow(BuilderError);

    const picker = new ColorPicker("theme_col")
      .defaultColor("blurple")
      .required(true);
    expect(picker.toJSON()).toEqual({
      type: ComponentKind.ColorPicker,
      custom_id: "theme_col",
      default: 0x5865f2,
      required: true,
    });
    picker.clearDefaultColor();
    expect(picker.toJSON().default).toBeUndefined();

    const modal = new Modal("prefs_modal", "Server Theme")
      .fileUpload("banner", "Upload Banner", { fileTypes: ["image", ".webp"] })
      .colorPicker("accent", "Brand Color", {
        description: "Pick your primary server color",
        defaultColor: "#10B981",
      })
      .addLabelComponents((l) =>
        l.label("Secondary Color").setColorPickerComponent((cp) => cp.customId("sec_col"))
      );

    const modalJson = modal.toJSON();
    expect(modalJson.components).toHaveLength(3);
    expect(new Modal(modalJson).toJSON()).toEqual(modalJson);
  });
});


