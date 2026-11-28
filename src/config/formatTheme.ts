/** Visual identity per output format. Purely presentational - does not touch the format catalog. */
const ACCENTS: Record<string, string> = {
  PDF: "#ff5c6c",
  DOCX: "#4d8dff",
  XLSX: "#2fd37a",
  PPTX: "#ff8f3d",
  TXT: "#9fb4cf",
  JPG: "#f6c744",
  PNG: "#2dd4bf",
  HTML: "#ff7a45",
  RTF: "#a98bff",
  ODT: "#62b4ff",
  CSV: "#58e08a",
  ODS: "#3fd9a8",
  MD: "#c58bff",
  WEBP: "#3cc2ff",
  BMP: "#ff7d96",
  TIFF: "#ee82ee",
};

export function formatAccent(extension: string): string {
  return ACCENTS[extension.toUpperCase()] ?? "#36e5ff";
}
