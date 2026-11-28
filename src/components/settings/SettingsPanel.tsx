import type { Theme } from "../../types";

interface SettingsPanelProps {
  theme: Theme;
  isOpen: boolean;
  onThemeChange: (theme: Theme) => void;
  onClose: () => void;
}

export default function SettingsPanel({
  theme,
  isOpen,
  onThemeChange,
  onClose,
}: SettingsPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="settings-backdrop" onClick={onClose}>
      <aside
        className="settings-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="settings-heading">
          <div>
            <span className="settings-eyebrow">FILEORBIT CONTROL</span>
            <h2>Settings</h2>
          </div>

          <button
            className="close-settings"
            type="button"
            onClick={onClose}
            aria-label="Close settings"
          >
            ×
          </button>
        </div>

        <section className="settings-section">
          <span className="settings-label">APPEARANCE</span>
          <h3>Interface theme</h3>
          <p>Choose the appearance of your FileOrbit workspace.</p>

          <div className="theme-options">
            <button
              type="button"
              className={theme === "dark" ? "active" : ""}
              onClick={() => onThemeChange("dark")}
              aria-pressed={theme === "dark"}
            >
              <span>◐</span> Dark
            </button>

            <button
              type="button"
              className={theme === "light" ? "active" : ""}
              onClick={() => onThemeChange("light")}
              aria-pressed={theme === "light"}
            >
              <span>☼</span> Light
            </button>
          </div>
        </section>

        <section className="settings-section">
          <span className="settings-label">APPLICATION</span>
          <h3>FileOrbit</h3>
          <p>Intelligent file conversion interface.</p>
          <div className="settings-info">
            <span>Version</span>
            <strong>1.0.0</strong>
          </div>
          <div className="settings-info">
            <span>Platform</span>
            <strong>Windows Desktop</strong>
          </div>
        </section>

        <div className="settings-footer">
          <span className="settings-footer-mark">F</span>
          <span>FileOrbit · Made for productivity</span>
        </div>
      </aside>
    </div>
  );
}