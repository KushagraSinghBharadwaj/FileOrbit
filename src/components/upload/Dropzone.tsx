import type { PointerEvent } from "react";
import { formatCatalog } from "../../config/formats";

interface DropzoneProps {
  busy: boolean;
  dragging: boolean;
  onChoose: () => void;
}

const SUPPORTED = Array.from(
  new Set(Object.keys(formatCatalog).map((key) => key.toUpperCase()))
);

export default function Dropzone({ busy, dragging, onChoose }: DropzoneProps) {
  function handleMove(event: PointerEvent<HTMLButtonElement>) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const mx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const my = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    el.style.setProperty("--mx", mx.toFixed(3));
    el.style.setProperty("--my", my.toFixed(3));
  }

  function handleLeave(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.style.setProperty("--mx", "0");
    event.currentTarget.style.setProperty("--my", "0");
  }

  return (
    <div className={`empty-state dropzone-wrap${dragging ? " is-dragging" : ""}`}>
      <button
        type="button"
        className="dropzone"
        onClick={onChoose}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        disabled={busy}
        aria-label="Choose a file to convert"
      >
        <span className="dz-rings" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="dz-core" aria-hidden="true">
          <span className="dz-plus">+</span>
        </span>
      </button>

      <h2>Your files, ready to transform</h2>
      <p>Drop a file anywhere in this window, or choose one to open its conversion wheel.</p>

      <button
        className="toolbar-button open-file-button"
        type="button"
        onClick={onChoose}
        disabled={busy}
      >
        {busy ? "Opening..." : "Choose a file"}
      </button>

      <ul className="dz-types" aria-label="Supported input formats">
        {SUPPORTED.map((type) => (
          <li key={type}>{type}</li>
        ))}
      </ul>
    </div>
  );
}
