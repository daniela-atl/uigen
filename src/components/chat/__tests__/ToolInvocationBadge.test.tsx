import { test, expect, describe, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationBadge, getToolLabel } from "../ToolInvocationBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// Build a ToolInvocation for testing
const inv = (
  toolName: string,
  args: Record<string, unknown>,
  state: "call" | "partial-call" | "result" = "result",
  result: unknown = "ok"
) => ({ toolCallId: "test-id", toolName, args, state, result }) as unknown as ToolInvocation;

// ─── getToolLabel (pure function) ──────────────────────────────────────────

describe("getToolLabel — str_replace_editor", () => {
  test("create returns Creating with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "create", path: "/src/App.tsx" }))).toBe("Creating App.tsx");
  });

  test("str_replace returns Editing with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "str_replace", path: "/src/Button.tsx" }))).toBe("Editing Button.tsx");
  });

  test("insert returns Editing with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "insert", path: "/src/utils/helpers.ts" }))).toBe("Editing helpers.ts");
  });

  test("view returns Viewing with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "view", path: "/src/App.tsx" }))).toBe("Viewing App.tsx");
  });

  test("undo_edit returns Reverting with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "undo_edit", path: "/src/App.tsx" }))).toBe("Reverting App.tsx");
  });

  test("unknown command falls back to Editing with filename", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "something_else", path: "/src/App.tsx" }))).toBe("Editing App.tsx");
  });

  test("create without path returns Creating file", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "create" }))).toBe("Creating file");
  });

  test("str_replace without path returns Editing file", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "str_replace" }))).toBe("Editing file");
  });

  test("uses basename only for deeply nested paths", () => {
    expect(getToolLabel(inv("str_replace_editor", { command: "create", path: "/src/components/ui/deep/Card.tsx" }))).toBe("Creating Card.tsx");
  });
});

describe("getToolLabel — file_manager", () => {
  test("rename returns Renaming with filename", () => {
    expect(getToolLabel(inv("file_manager", { command: "rename", path: "/src/OldName.tsx" }))).toBe("Renaming OldName.tsx");
  });

  test("delete returns Deleting with filename", () => {
    expect(getToolLabel(inv("file_manager", { command: "delete", path: "/src/Deprecated.tsx" }))).toBe("Deleting Deprecated.tsx");
  });

  test("rename without path returns Renaming file", () => {
    expect(getToolLabel(inv("file_manager", { command: "rename" }))).toBe("Renaming file");
  });

  test("unknown command falls back to raw tool name", () => {
    expect(getToolLabel(inv("file_manager", { command: "unknown" }))).toBe("file_manager");
  });
});

test("getToolLabel — unknown tool returns raw tool name", () => {
  expect(getToolLabel(inv("some_other_tool", {}))).toBe("some_other_tool");
});

// ─── ToolInvocationBadge (component) ───────────────────────────────────────

describe("ToolInvocationBadge", () => {
  test("renders the correct label text", () => {
    render(<ToolInvocationBadge toolInvocation={inv("str_replace_editor", { command: "create", path: "/src/App.tsx" })} />);
    expect(screen.getByText("Creating App.tsx")).toBeDefined();
  });

  test("shows green dot when state is result with a result", () => {
    const { container } = render(
      <ToolInvocationBadge toolInvocation={inv("str_replace_editor", { command: "create", path: "/src/App.tsx" }, "result", "ok")} />
    );
    expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
    expect(container.querySelector(".animate-spin")).toBeNull();
  });

  test("shows spinner when state is call", () => {
    const { container } = render(
      <ToolInvocationBadge toolInvocation={inv("str_replace_editor", { command: "create", path: "/src/App.tsx" }, "call")} />
    );
    expect(container.querySelector(".animate-spin")).not.toBeNull();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("shows spinner when state is partial-call", () => {
    const { container } = render(
      <ToolInvocationBadge toolInvocation={inv("str_replace_editor", { command: "create", path: "/src/App.tsx" }, "partial-call")} />
    );
    expect(container.querySelector(".animate-spin")).not.toBeNull();
    expect(container.querySelector(".bg-emerald-500")).toBeNull();
  });

  test("renders file_manager delete label", () => {
    render(<ToolInvocationBadge toolInvocation={inv("file_manager", { command: "delete", path: "/src/Old.tsx" }, "result", { success: true })} />);
    expect(screen.getByText("Deleting Old.tsx")).toBeDefined();
  });

  test("renders file_manager rename label", () => {
    render(<ToolInvocationBadge toolInvocation={inv("file_manager", { command: "rename", path: "/src/Old.tsx" }, "result", { success: true })} />);
    expect(screen.getByText("Renaming Old.tsx")).toBeDefined();
  });

  test("falls back to raw tool name for unknown tools", () => {
    render(<ToolInvocationBadge toolInvocation={inv("custom_tool", {})} />);
    expect(screen.getByText("custom_tool")).toBeDefined();
  });
});
