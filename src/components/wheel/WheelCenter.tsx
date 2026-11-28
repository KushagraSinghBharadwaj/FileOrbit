import type { ReactNode } from "react";
import type { FileInfo } from "../../types";

export type WheelStatus = "idle" | "processing" | "success" | "error";

interface WheelCenterProps {
  file: FileInfo;
  selectedFormat: string | null;
  /** Optional: conversion state, drives the hub's status ring. */
  status?: WheelStatus;
  /** Optional: extra hub content (conversion / compression controls). */
  children?: ReactNode;
}

function formatSize(size?: number) {
  if (size === undefined) return "";

  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WheelCenter({
  file,
  selectedFormat,
  status = "idle",
  children,
}: WheelCenterProps) {
  return (
    <div className={`center-wrap status-${status}`}>
      <div className="center-file-card">
        <div className="center-file-orbit" />

        <div className="center-file-icon">
          <span>{file.icon || file.extension.toUpperCase()}</span>
        </div>

        <strong className="center-file-name" title={file.name}>
          {file.name}
        </strong>

        <span className="center-file-size">{formatSize(file.size)}</span>

        <div className="center-conversion">
          <span>{file.extension.toUpperCase()}</span>
          <span className="center-arrow">→</span>
          <span>{selectedFormat || "SELECT FORMAT"}</span>
        </div>

        {children}
      </div>
    </div>
  );
}
