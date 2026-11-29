
import { useEffect, useRef, useState } from "react";
import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";
import type { CSSProperties } from "react";
import RadialWheel from "./components/wheel/RadialWheel";
import SettingsPanel from "./components/settings/SettingsPanel";
import Dropzone from "./components/upload/Dropzone";
import { useFileDrop } from "./hooks/useFileDrop";
import { useWheelPosition } from "./hooks/useWheelPosition";
import { getAvailableFormats } from "./config/formats";
import { HOLE_RADIUS, wheelSize } from "./config/wheelGeometry";
import type { FormatOption } from "./config/formats";
import type { FileInfo, Theme } from "./types";
import { bridge } from "./bridge";

type ConversionStatus = "idle" | "processing" | "success" | "error";
type ProcessingAction = "conversion" | "compression" | null;

export default function App() {
  const [theme, setTheme] = useState<Theme>("dark");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [activeFile, setActiveFile] = useState<FileInfo | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [opening, setOpening] = useState(false);
  const [windowHidden, setWindowHidden] = useState(false);
  const shellRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onVisibility = () => setWindowHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    let unlisten: (() => void) | undefined;
    let disposed = false;

    listen("fileorbit://double-right-click", async () => {
      setFileError(null);
      resetConversion();
      setOpening(true);
      setActiveFile(null);
      setSelectedFormat(null);

      try {
        const file = await bridge.getActiveFile();

        if (!file) {
          throw new Error("Select exactly one file in File Explorer.");
        }

        setActiveFile(file);
      } catch (error) {
        setFileError(error instanceof Error ? error.message : String(error));
        setOpening(false);
        try {
          await bridge.closeOverlay();
        } catch (closeError) {
          console.error("Could not close overlay after selection failure:", closeError);
        }
        return;
      }

      try {
        await bridge.showOverlay();
      } catch (error) {
        setFileError(error instanceof Error ? error.message : String(error));
        try {
          await bridge.closeOverlay();
        } catch (closeError) {
          console.error("Could not close overlay after activation failure:", closeError);
        }
      } finally {
        setOpening(false);
      }
    }).then((stopListening) => {
      if (disposed) {
        stopListening();
      } else {
        unlisten = stopListening;
      }
    }).catch((error) => {
      console.error("FileOrbit event listener error:", error);
    });

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);
  const wheelPosition = useWheelPosition(activeFile);

  const [conversionStatus, setConversionStatus] =
    useState<ConversionStatus>("idle");
  const [processingAction, setProcessingAction] =
    useState<ProcessingAction>(null);
  const [conversionMessage, setConversionMessage] = useState("");
  const [outputPath, setOutputPath] = useState<string | null>(null);

  useEffect(() => {
    let disposed = false;
    let receivedExternalFile = false;
    let unlisten: (() => void) | undefined;

    const openPendingFiles = async (): Promise<boolean> => {
      try {
        const paths = await invoke<string[]>("take_pending_open_files");

        if (paths.length === 0) {
          return false;
        }

        receivedExternalFile = true;
        setFileError(null);
        resetConversion();
        setOpening(true);
        setActiveFile(null);
        setSelectedFormat(null);

        try {
          const file = await invoke<FileInfo>("inspect_file", {
            path: paths[0],
          });

          if (disposed) return true;

          setActiveFile(file);
          await bridge.showOverlay();
        } catch (error) {
          if (!disposed) {
            setFileError(error instanceof Error ? error.message : String(error));
            try {
              await bridge.showOverlay();
            } catch (showError) {
              console.error("Could not display opened file:", showError);
            }
          }
        } finally {
          if (!disposed) setOpening(false);
        }

        return true;
      } catch (error) {
        console.error("Could not retrieve pending file paths:", error);
        return false;
      }
    };

    const initialize = async () => {
      try {
        const stopListening = await listen("fileorbit://open-files", () => {
          void openPendingFiles();
        });

        if (disposed) {
          stopListening();
          return;
        }

        unlisten = stopListening;

        const hadPendingFile = await openPendingFiles();

        if (!hadPendingFile) {
          bridge.getActiveFile()
            .then((file) => {
              if (!disposed && !receivedExternalFile) {
                setActiveFile(file);
              }
            })
            .catch((error) => console.error("Active file error:", error));
        }
      } catch (error) {
        console.error("File-open listener initialization failed:", error);
      }
    };

    void initialize();

    return () => {
      disposed = true;
      unlisten?.();
    };
  }, []);

  const formats = activeFile
    ? getAvailableFormats(activeFile.extension)
    : [];

  const dropping = useFileDrop(
    {
      onFile: (file) => {
        setFileError(null);
        resetConversion();
        setActiveFile(file);
        setSelectedFormat(null);
      },
      onError: setFileError,
    },
    conversionStatus !== "processing"
  );

  function resetConversion() {
    setConversionStatus("idle");
    setProcessingAction(null);
    setConversionMessage("");
    setOutputPath(null);
  }

  async function handleOpenFile() {
    setFileError(null);
    resetConversion();
    setOpening(true);

    try {
      const file = await bridge.pickFile();

      if (file) {
        setActiveFile(file);
        setSelectedFormat(null);
      }
    } catch (error) {
      setFileError(error instanceof Error ? error.message : String(error));
    } finally {
      setOpening(false);
    }
  }

  function handleFormatSelect(format: FormatOption) {
    setSelectedFormat(format.extension);
    resetConversion();
  }

  async function handleConvert() {
    if (!activeFile || !selectedFormat || conversionStatus === "processing") {
      return;
    }

    setFileError(null);
    resetConversion();

    const extension = selectedFormat.toLowerCase();
    const baseName = activeFile.name.replace(/\.[^.]+$/, "") || activeFile.name;
    const defaultName = `${baseName}.${extension}`;

    try {
      const chosenPath = await bridge.saveFilePath(defaultName, extension);

      if (!chosenPath) {
        return;
      }

      let destinationPath = chosenPath;

      if (!destinationPath.toLowerCase().endsWith(`.${extension}`)) {
        const lastSlash = Math.max(
          destinationPath.lastIndexOf("/"),
          destinationPath.lastIndexOf("\\")
        );
        const lastDot = destinationPath.lastIndexOf(".");

        if (lastDot > lastSlash) {
          destinationPath = destinationPath.substring(0, lastDot);
        }

        destinationPath += `.${extension}`;
      }

      setProcessingAction("conversion");
      setConversionStatus("processing");
      setConversionMessage("Converting your file. Please wait...");

      const result = await bridge.convertFile(
        activeFile.path,
        destinationPath,
        extension
      );

      setOutputPath(result);
      setConversionStatus("success");
      setConversionMessage("Conversion completed successfully.");
    } catch (error) {
      setConversionStatus("error");
      setConversionMessage(
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      setProcessingAction(null);
    }
  }

  async function handleCompress() {
    if (!activeFile || conversionStatus === "processing") {
      return;
    }

    const extension = activeFile.extension.toLowerCase();
    const isPdf = extension === "pdf";
    const isImage = ["jpg", "jpeg", "png"].includes(extension);

    if (!isPdf && !isImage) {
      return;
    }

    setFileError(null);
    resetConversion();

    const baseName = activeFile.name.replace(/\.[^.]+$/, "") || activeFile.name;
    const defaultName = `${baseName}_compressed.${extension}`;

    try {
      const chosenPath = await bridge.saveFilePath(defaultName, extension);

      if (!chosenPath) {
        return;
      }

      let destinationPath = chosenPath;

      if (!destinationPath.toLowerCase().endsWith(`.${extension}`)) {
        const lastSlash = Math.max(
          destinationPath.lastIndexOf("/"),
          destinationPath.lastIndexOf("\\")
        );
        const lastDot = destinationPath.lastIndexOf(".");

        if (lastDot > lastSlash) {
          destinationPath = destinationPath.substring(0, lastDot);
        }

        destinationPath += `.${extension}`;
      }

      setProcessingAction("compression");
      setConversionStatus("processing");
      setConversionMessage(
        isPdf ? "Optimizing PDF. Please wait..." : "Compressing image. Please wait..."
      );

      const result = isPdf
        ? await bridge.compressPdf(activeFile.path, destinationPath)
        : await bridge.compressImage(activeFile.path, destinationPath);

      setOutputPath(destinationPath);
      setConversionStatus("success");
      setConversionMessage(result);
    } catch (error) {
      setConversionStatus("error");
      setConversionMessage(
        error instanceof Error ? error.message : String(error)
      );
    } finally {
      setProcessingAction(null);
    }
  }
  const compressible =
    activeFile !== null &&
    ["pdf", "jpg", "jpeg", "png"].includes(activeFile.extension.toLowerCase());

  const hubControls = activeFile ? (
    <div className={`hub-controls ${conversionStatus}`}>
      {selectedFormat && (
        <button
          className="convert-button hub-button"
          type="button"
          onClick={() => void handleConvert()}
          disabled={conversionStatus === "processing"}
        >
          {processingAction === "conversion" ? "Converting..." : "Convert file"}
        </button>
      )}

      {compressible && (
        <button
          className="convert-button hub-button hub-button-secondary"
          type="button"
          onClick={() => void handleCompress()}
          disabled={conversionStatus === "processing"}
        >
          {processingAction === "compression"
            ? "Compressing..."
            : activeFile.extension.toLowerCase() === "pdf"
              ? "Compress PDF"
              : "Compress Image"}
        </button>
      )}

      {conversionStatus === "processing" && (
        <div
          className="progress-track"
          role="progressbar"
          aria-label={
            processingAction === "compression"
              ? "Compression in progress"
              : "Conversion in progress"
          }
        >
          <span />
        </div>
      )}

      {conversionMessage && (
        <div
          className={`conversion-message ${conversionStatus}`}
          role={conversionStatus === "error" ? "alert" : "status"}
          title={conversionMessage}
        >
          {conversionMessage}
        </div>
      )}

      {conversionStatus === "success" && outputPath && (
        <div className="conversion-output" title={outputPath}>
          Saved to: {outputPath}
        </div>
      )}
    </div>
  ) : null;

  return (
    <main
      ref={shellRef}
      className={`app-shell floating is-ready${windowHidden ? " is-paused" : ""}`}
      data-theme={theme}
    >
      <section
        className="overlay-stage"
        style={
          {
            "--wheel-x": `${wheelPosition.x}px`,
            "--wheel-y": `${wheelPosition.y}px`,
            "--wheel-size": `${wheelSize()}px`,
            "--hole": `${HOLE_RADIUS}px`,
          } as CSSProperties
        }
      >
        {activeFile ? (
          <RadialWheel
            file={activeFile}
            formats={formats}
            selectedFormat={selectedFormat}
            onSelectFormat={handleFormatSelect}
            status={conversionStatus}
          />
        ) : (
          <Dropzone
            busy={opening}
            dragging={dropping}
            onChoose={() => void handleOpenFile()}
          />
        )}

        {/* Notice dock: sits below the ring, never over the transparent opening. */}
        <div className="notice-dock">
          {activeFile && formats.length === 0 && (
            <div className="notice-pill" role="status">
              No conversions available for .{activeFile.extension || "this"} files.
            </div>
          )}

          {hubControls}

          {fileError && (
            <div className="error-message" role="alert">
              {fileError}
            </div>
          )}
        </div>
      </section>

      {dropping && (
        <div className="drop-veil" aria-hidden="true">
          <div className="drop-veil-ring" />
          <strong>Release to open</strong>
        </div>
      )}

      <SettingsPanel
        theme={theme}
        isOpen={settingsOpen}
        onThemeChange={setTheme}
        onClose={() => setSettingsOpen(false)}
      />
    </main>
  );
}
