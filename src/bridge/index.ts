import { mockBridge } from "./mockBridge";
import { tauriBridge } from "./tauriBridge";
import type { FileOrbitBridge } from "./types";

const isTauri =
  typeof window !== "undefined" &&
  "__TAURI_INTERNALS__" in window;

export const bridge: FileOrbitBridge = isTauri
  ? tauriBridge
  : mockBridge;