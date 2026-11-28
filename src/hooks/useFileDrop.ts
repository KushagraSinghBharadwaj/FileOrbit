import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import type { FileInfo } from "../types";

interface Handlers {
  onFile: (file: FileInfo) => void;
  onError: (message: string) => void;
}

/**
 * Native drag-and-drop for the Tauri window. Uses the existing `inspect_file`
 * command (same one tauriBridge.pickFile uses). Inert outside Tauri (browser/mock).
 */
export function useFileDrop(handlers: Handlers, enabled: boolean) {
  const [dragging, setDragging] = useState(false);
  const handlersRef = useRef(handlers);
  const enabledRef = useRef(enabled);

  handlersRef.current = handlers;
  enabledRef.current = enabled;

  useEffect(() => {
    if (!("__TAURI_INTERNALS__" in window)) return;

    let unlisten: (() => void) | undefined;
    let cancelled = false;

    getCurrentWebview()
      .onDragDropEvent(async (event) => {
        const payload = event.payload;

        if (payload.type === "enter" || payload.type === "over") {
          if (enabledRef.current) setDragging(true);
          return;
        }

        setDragging(false);

        if (payload.type !== "drop" || !enabledRef.current) return;

        const path = payload.paths[0];
        if (!path) return;

        try {
          const file = await invoke<FileInfo>("inspect_file", { path });
          handlersRef.current.onFile(file);
        } catch (error) {
          handlersRef.current.onError(
            error instanceof Error ? error.message : String(error)
          );
        }
      })
      .then((fn) => {
        if (cancelled) fn();
        else unlisten = fn;
      })
      .catch((error) => console.warn("Drag-drop unavailable:", error));

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, []);

  return dragging;
}
