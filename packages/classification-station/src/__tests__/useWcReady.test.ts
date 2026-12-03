import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useWcReady } from "../useWcReady";

const waiters = new Map<string, () => void>();
const mockWait = vi.fn(
  (tag: string) =>
    new Promise<void>((resolve) => {
      waiters.set(tag, resolve);
    }),
);
vi.mock("../loadClassificationStationWc", () => ({
  waitForWcElementReady: (tag: string) => mockWait(tag),
}));

beforeEach(() => {
  waiters.clear();
  mockWait.mockClear();
});

describe("useWcReady", () => {
  it("is ready on the first render when every tag is already defined", () => {
    customElements.define("cs-ready-a", class extends HTMLElement {});
    customElements.define("cs-ready-b", class extends HTMLElement {});
    const { result } = renderHook(() => useWcReady("cs-ready-a", "cs-ready-b"));
    expect(result.current).toBe(true);
    expect(mockWait).not.toHaveBeenCalled();
  });

  it("waits for every tag before turning ready", async () => {
    const { result } = renderHook(() => useWcReady("cs-wait-a", "cs-wait-b"));
    expect(result.current).toBe(false);
    expect(mockWait).toHaveBeenCalledWith("cs-wait-a");
    expect(mockWait).toHaveBeenCalledWith("cs-wait-b");

    await act(async () => waiters.get("cs-wait-a")!());
    expect(result.current).toBe(false);

    await act(async () => waiters.get("cs-wait-b")!());
    expect(result.current).toBe(true);
  });

  it("logs, and stays not ready, when the bundle fails to load", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    mockWait.mockImplementationOnce(() => Promise.reject(new Error("404")));
    const { result } = renderHook(() => useWcReady("cs-fail"));
    await act(async () => {});
    expect(result.current).toBe(false);
    expect(error).toHaveBeenCalled();
    error.mockRestore();
  });
});
