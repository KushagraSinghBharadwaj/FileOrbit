import type { FileOrbitBridge } from "./types";
import type { FileInfo } from "../types";

const mockFile: FileInfo = {
  path: "C:/Users/User/Documents/Project.pdf",
  name: "Project.pdf",
  extension: "pdf",
  description: "PDF document",
  icon: "PDF",
  size: 204800,
};

export const mockBridge: FileOrbitBridge = {
  async getActiveFile() {
    return mockFile;
  },

  async pickFile() {
    return mockFile;
  },

  async saveFilePath() {
    return null;
  },

  async convertFile() {
    throw new Error("Run FileOrbit as a desktop application to convert files.");
  },

  async compressPdf() {
    throw new Error("Run FileOrbit as a desktop application to compress PDFs.");
  },

  async compressImage() {
    throw new Error("Run FileOrbit as a desktop application to compress images.");
  },

  async getMousePosition() {
    return { x: 640, y: 450 };
  },

  async getFileBounds() {
    return null;
  },

  async showOverlay() {
    console.info("[MockBridge] Show overlay requested");
  },

  async closeOverlay() {
    console.info("[MockBridge] Close overlay requested");
  },

  async minimizeOverlay() {
    console.info("[MockBridge] Minimize overlay requested");
  },
};