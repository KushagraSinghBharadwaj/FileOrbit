
export type Theme = "dark" | "light";

export interface FileInfo {
  path: string;
  name: string;
  extension: string;
  description: string;
  icon: string;
  size?: number;
}

export interface ScreenPosition {
  x: number;
  y: number;
}

export interface FileBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WheelSelection {
  inputFile: FileInfo;
  outputFormat: string;
}

export type ConversionStatus =
  | "idle"
  | "processing"
  | "success"
  | "error";
