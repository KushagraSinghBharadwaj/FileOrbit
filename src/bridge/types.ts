import type { FileInfo, FileBounds, ScreenPosition } from "../types";

export interface FileOrbitBridge {
  getActiveFile(): Promise<FileInfo | null>;
  pickFile(): Promise<FileInfo | null>;
  saveFilePath(defaultName: string, extension: string): Promise<string | null>;
  convertFile(inputPath: string, outputPath: string, outputFormat: string): Promise<string>;
  compressPdf(inputPath: string, outputPath: string): Promise<string>;
  compressImage(inputPath: string, outputPath: string): Promise<string>;
  getMousePosition(): Promise<ScreenPosition>;
  getFileBounds(): Promise<FileBounds | null>;
  showOverlay(): Promise<void>;
  closeOverlay(): Promise<void>;
  minimizeOverlay(): Promise<void>;
}