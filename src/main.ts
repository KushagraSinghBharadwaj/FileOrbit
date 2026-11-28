import "./styles.css";

type Theme = "dark" | "light";

type FormatOption = {
  extension: string;
  name: string;
  symbol: string;
};

const formatCatalog: Record<string, FormatOption[]> = {
  pdf: [
    { extension: "DOCX", name: "Word document", symbol: "W" },
    { extension: "TXT", name: "Plain text", symbol: "T" },
    { extension: "JPG", name: "JPEG image", symbol: "J" },
    { extension: "PNG", name: "PNG image", symbol: "P" },
    { extension: "WEBP", name: "Web image", symbol: "W" },
    { extension: "HTML", name: "Web document", symbol: "H" },
    { extension: "RTF", name: "Rich text", symbol: "R" },
    { extension: "PPTX", name: "Presentation", symbol: "S" },
  ],
  docx: [
    { extension: "PDF", name: "PDF document", symbol: "P" },
    { extension: "TXT", name: "Plain text", symbol: "T" },
    { extension: "RTF", name: "Rich text", symbol: "R" },
    { extension: "HTML", name: "Web document", symbol: "H" },
    { extension: "ODT", name: "OpenDocument text", symbol: "O" },
    { extension: "EPUB", name: "E-book", symbol: "E" },
    { extension: "MD", name: "Markdown", symbol: "M" },
  ],
  xlsx: [
    { extension: "CSV", name: "Comma-separated values", symbol: "C" },
    { extension: "PDF", name: "PDF document", symbol: "P" },
    { extension: "XLS", name: "Excel 97–2003", symbol: "X" },
    { extension: "ODS", name: "OpenDocument sheet", symbol: "O" },
    { extension: "TSV", name: "Tab-separated values", symbol: "T" },
    { extension: "HTML", name: "Web document", symbol: "H" },
    { extension: "TXT", name: "Plain text", symbol: "T" },
  ],
  png: [
    { extension: "JPG", name: "JPEG image", symbol: "J" },
    { extension: "WEBP", name: "Web image", symbol: "W" },
    { extension: "AVIF", name: "AVIF image", symbol: "A" },
    { extension: "BMP", name: "Bitmap image", symbol: "B" },
    { extension: "TIFF", name: "TIFF image", symbol: "T" },
    { extension: "ICO", name: "Icon image", symbol: "I" },
  ],
};

const sampleFiles: Record<string, { name: string; description: string; icon: string }> = {
  pdf: {
    name: "Project_Proposal_2026.pdf",
    description: "PDF document · 2.4 MB",
    icon: "PDF",
  },
  docx: {
    name: "Annual_Report_2026.docx",
    description: "Word document · 1.8 MB",
    icon: "DOC",
  },
  xlsx: {
    name: "Financial_Overview.xlsx",
    description: "Excel workbook · 856 KB",
    icon: "XLS",
  },
  png: {
    name: "Product_Preview.png",
    description: "PNG image · 3.2 MB",
    icon: "IMG",
  },
};

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
  <div class="app-shell" data-theme="dark">
    <header class="topbar">
      <a class="brand" href="#" aria-label="FileOrbit home">
        <span class="brand-mark"><span></span><span></span><span></span></span>
        <span class="brand-name">File<span>Orbit</span></span>
      </a>

      <div class="topbar-right">
        <span class="preview-indicator"><i></i> INTERACTIVE PREVIEW</span>
        <button class="icon-button theme-button" id="theme-toggle" aria-label="Toggle theme" title="Toggle appearance">
          <span id="theme-icon">☼</span>
        </button>
        <button class="icon-button settings-button" id="settings-toggle" aria-label="Open settings" title="Settings">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="m19.4 15 .1.1 1.4 1.1-1.5 2.6-1.7-.6a8 8 0 0 1-1.8 1l-.3 1.8h-3l-.3-1.8a8 8 0 0 1-1.8-1l-1.7.6-1.5-2.6 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.5-2.6 1.7.6a8 8 0 0 1 1.8-1l.3-1.8h3l.3 1.8a8 8 0 0 1 1.8 1l1.7-.6 1.5 2.6-1.4 1.1a7 7 0 0 1 0 1.9Z"></path>
          </svg>
        </button>
      </div>
    </header>

    <main class="main-content">
      <section class="intro">
        <div>
          <div class="eyebrow"><span></span> YOUR FILES, IN ORBIT</div>
          <h1>Conversion, <span>in a new dimension.</span></h1>
          <p class="intro-copy">One gesture. Every format. A simpler way to transform your files.</p>
        </div>

        <div class="file-picker-wrap">
          <label for="sample-file">PREVIEW A FILE</label>
          <select id="sample-file">
            <option value="pdf">Project proposal · PDF</option>
            <option value="docx">Annual report · DOCX</option>
            <option value="xlsx">Financial overview · XLSX</option>
            <option value="png">Product preview · PNG</option>
          </select>
        </div>
      </section>

      <section class="stage" aria-label="FileOrbit radial conversion wheel">
        <div class="stage-glow"></div>
        <div class="stage-grid"></div>

        <div class="stage-caption">
          <span class="caption-line"></span>
          <span>SELECT YOUR OUTPUT FORMAT</span>
          <span class="caption-line"></span>
        </div>

        <div class="wheel" id="wheel">
          <div class="wheel-halo"></div>
          <div class="wheel-track"></div>
          <div class="wheel-inner-ring"></div>
          <div class="wheel-options" id="wheel-options"></div>

          <div class="wheel-center">
            <div class="center-orbit orbit-one"></div>
            <div class="center-orbit orbit-two"></div>
            <div class="file-card">
              <div class="file-icon" id="file-icon">PDF</div>
              <div class="file-card-name" id="file-name">Project_Proposal_2026.pdf</div>
              <div class="file-card-meta" id="file-meta">PDF document · 2.4 MB</div>
              <div class="file-card-divider"></div>
              <div class="source-label"><span></span> SOURCE FILE</div>
            </div>
          </div>
        </div>

        <div class="wheel-instruction">
          <span class="instruction-dot"></span>
          Choose a format around your file
        </div>

        <div class="selection-message" id="selection-message" aria-live="polite">
          <span class="message-symbol">✦</span>
          <span id="message-text">Choose an output format to get started</span>
        </div>
      </section>

      <footer class="bottom-bar">
        <div class="bottom-note">
          <span class="status-dot"></span>
          <span>DESIGNED FOR EFFORTLESS CONVERSION</span>
        </div>
        <span class="version-label">FILEORBIT <span>·</span> 0.1.0</span>
      </footer>
    </main>

    <div class="settings-backdrop" id="settings-backdrop" hidden>
      <aside class="settings-panel" aria-label="FileOrbit settings">
        <div class="settings-heading">
          <div>
            <span class="eyebrow">PREFERENCES</span>
            <h2>Settings</h2>
          </div>
          <button class="icon-button" id="settings-close" aria-label="Close settings">×</button>
        </div>
        <div class="settings-section">
          <span class="settings-label">APPEARANCE</span>
          <div class="setting-row">
            <div><strong>Wheel appearance</strong><small>Switch between light and dark themes</small></div>
            <button class="small-action" id="settings-theme">Change</button>
          </div>
        </div>
        <div class="settings-section">
          <span class="settings-label">CONVERSION</span>
          <div class="setting-row">
            <div><strong>Output location</strong><small>Choose where converted files will be saved</small></div>
            <span class="coming-soon">COMING SOON</span>
          </div>
          <div class="setting-row">
            <div><strong>Format preferences</strong><small>Customize available output formats</small></div>
            <span class="coming-soon">COMING SOON</span>
          </div>
        </div>
        <div class="settings-footer">
          <span class="brand-name">File<span>Orbit</span></span>
          <span>Version 0.1.0 · Tauri 2</span>
        </div>
      </aside>
    </div>
  </div>
`;

let currentTheme: Theme = "dark";
let currentInput = "pdf";

const wheelOptions = document.querySelector<HTMLDivElement>("#wheel-options")!;
const fileName = document.querySelector<HTMLDivElement>("#file-name")!;
const fileMeta = document.querySelector<HTMLDivElement>("#file-meta")!;
const fileIcon = document.querySelector<HTMLDivElement>("#file-icon")!;
const message = document.querySelector<HTMLSpanElement>("#message-text")!;
const selectionMessage = document.querySelector<HTMLDivElement>("#selection-message")!;
const shell = document.querySelector<HTMLDivElement>(".app-shell")!;

function renderWheel(): void {
  const formats = formatCatalog[currentInput];
  const radius = 218;

  wheelOptions.innerHTML = formats.map((format, index) => {
    const angle = (360 / formats.length) * index;
    return `
      <button
        class="wheel-option"
        type="button"
        data-format="${format.extension}"
        style="transform: translate(-50%, -50%) rotate(${angle}deg) translateY(-${radius}px) rotate(-${angle}deg)"
        aria-label="Convert to ${format.name}"
        title="${format.name}"
      >
        <span class="option-icon">${format.symbol}</span>
        <span class="option-extension">${format.extension}</span>
        <span class="option-name">${format.name}</span>
      </button>
    `;
  }).join("");

  wheelOptions.querySelectorAll<HTMLButtonElement>(".wheel-option").forEach((button) => {
    button.addEventListener("click", () => selectFormat(button.dataset.format!));
  });
}

function updateSource(): void {
  const file = sampleFiles[currentInput];
  fileName.textContent = file.name;
  fileMeta.textContent = file.description;
  fileIcon.textContent = file.icon;
  selectionMessage.classList.remove("visible");
  renderWheel();
}

function selectFormat(extension: string): void {
  wheelOptions.querySelectorAll<HTMLButtonElement>(".wheel-option").forEach((button) => {
    button.classList.toggle("selected", button.dataset.format === extension);
  });

  message.textContent = `${sampleFiles[currentInput].name} → ${extension} selected. Conversion engine will be connected in the next phase.`;
  selectionMessage.classList.add("visible");
}

function toggleTheme(): void {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  shell.dataset.theme = currentTheme;
  document.querySelector("#theme-icon")!.textContent = currentTheme === "dark" ? "☼" : "☾";
}

function toggleSettings(open: boolean): void {
  const backdrop = document.querySelector<HTMLDivElement>("#settings-backdrop")!;
  backdrop.hidden = !open;
}

document.querySelector<HTMLSelectElement>("#sample-file")!.addEventListener("change", (event) => {
  currentInput = (event.target as HTMLSelectElement).value;
  updateSource();
});

document.querySelector("#theme-toggle")!.addEventListener("click", toggleTheme);
document.querySelector("#settings-theme")!.addEventListener("click", toggleTheme);
document.querySelector("#settings-toggle")!.addEventListener("click", () => toggleSettings(true));
document.querySelector("#settings-close")!.addEventListener("click", () => toggleSettings(false));
document.querySelector("#settings-backdrop")!.addEventListener("click", (event) => {
  if (event.target === event.currentTarget) toggleSettings(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") toggleSettings(false);
});

renderWheel();



