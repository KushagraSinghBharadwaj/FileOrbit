import { invoke } from "@tauri-apps/api/core";
import { open, save } from "@tauri-apps/plugin-dialog";
import type { FileOrbitBridge } from "./types";
import type { FileInfo, FileBounds, ScreenPosition } from "../types";

export const tauriBridge: FileOrbitBridge = {
  async getActiveFile() {
    return await invoke<FileInfo | null>("get_active_file");
  },

  async pickFile() {
    const selected = await open({
      multiple: false,
      directory: false,
      title: "Select a file to convert",
    });

    if (!selected || Array.isArray(selected)) {
      return null;
    }

    return await invoke<FileInfo>("inspect_file", {
      path: selected,
    });
  },

  async saveFilePath(defaultName, extension) {
    const selected = await save({
      title: "Save converted file",
      defaultPath: defaultName,
      filters: [
        {
          name: `${extension.toUpperCase()} file`,
          extensions: [extension.toLowerCase()],
        },
      ],
    });

    return selected ?? null;
  },

  async convertFile(inputPath, outputPath, outputFormat) {
    return await invoke<string>("convert_file", {
      inputPath,
      outputPath,
      outputFormat,
    });
  },

  async compressPdf(inputPath, outputPath) {
    return await invoke<string>("compress_pdf", {
      inputPath,
      outputPath,
    });
  },

  async compressImage(inputPath, outputPath) {
    return await invoke<string>("compress_image", {
      inputPath,
      outputPath,
    });
  },

  async getMousePosition() {
    return await invoke<ScreenPosition>("get_mouse_position");
  },

  async getFileBounds() {
    return await invoke<FileBounds | null>("get_file_bounds");
  },

  async showOverlay() {
    await invoke("show_overlay");
  },

  async closeOverlay() {
    await invoke("close_overlay");
  },

  async minimizeOverlay() {
    await invoke("minimize_overlay");
  },
};