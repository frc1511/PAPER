import { describe, expect, it, vi } from "vitest";
import { resolveTask } from "../../networking/convertDoc";
import { TaskPriority, TaskStatus } from "../../networking/types";
import type { USD } from "../../unifiedStaticData";
import { ASTFilterSolvesTrue } from "../AST";
import { condition } from "../filterSpecBuilder.ts";
import PAPERContext from "../PAPERcontext";

vi.mock(import("virtual:config"), () => ({
  default: {
    firebase: {
      apiKey: "unconfigured",
      authDomain: "unconfigured",
      projectId: "unconfigured",
      storageBucket: "unconfigured",
      messagingSenderId: "unconfigured",
      appId: "unconfigured",
      enableNetworking: true,
    },
    PUBLIC_KEY: {
      key: "NONE",
    },
    USD: {
      subteamMapping: {
        0: "SubteamName",
        1: "Subteam With Space",
      },
      subteamPrefixes: ["GP", "EG", "DB", "DC"],
      subteamPrefixMapping: [],
      subteamPrefixSubordinates: [],
      machines: [0, 1, 2],
      machineMapping: {
        0: "MachineName",
        1: "MachineName With Space",
      },
      SINNCT: {
        0: "PersonName",
        1: "Person With Space In Name",
      },
    } as typeof USD,
  },
}));

const PAPERctx = PAPERContext(
  resolveTask({
    status: TaskStatus.Done,
    name: "test",
    subteam: 0,
    priority: TaskPriority.Low,
    part: 0,
    qty: 0,
    due: new Date(),
    owner: 0,
    machine: 0,
    id: "",
    lastUpdated: new Date(),
  }),
);

describe("PAPERContext - USD Mappings", () => {
  it("solves machine equal query", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.machine", "eq", "machine.MachineName"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves undefined machine mapping", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.machine", "eq", "machine.undef2"),
        PAPERctx,
      ),
    ).toBe(false);
  });

  it("solves machine equal with escaped name", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.machine", "neq", "machine.MachineName_With_Space"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves subteam equal query", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.subteam", "eq", "subteam.SubteamName"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves subteam equal with escaped name", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.subteam", "neq", "subteam.Subteam_With_Space"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves owner equal query", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.owner", "eq", "owner.PersonName"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves owner equal with escaped name", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.owner", "neq", "owner.Person_With_Space_In_Name"),
        PAPERctx,
      ),
    ).toBe(true);
  });
});

describe("PAPERContext - Enum Resolution", () => {
  it("solves priority enum equal query", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.priority", "eq", "priority.Low"),
        PAPERctx,
      ),
    ).toBe(true);
  });

  it("solves status enum equal query", () => {
    expect(
      ASTFilterSolvesTrue(
        condition("task.status", "eq", "status.Done"),
        PAPERctx,
      ),
    ).toBe(true);
  });
});
