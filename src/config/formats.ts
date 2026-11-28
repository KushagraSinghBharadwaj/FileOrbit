export interface FormatOption {
  extension: string;
  name: string;
  symbol: string;
}

const formats = {
  pdf: [
    ["DOCX", "Word document", "W"],
    ["XLSX", "Excel workbook", "X"],
    ["PPTX", "PowerPoint presentation", "P"],
    ["TXT", "Plain text", "T"],
    ["JPG", "JPEG image", "J"],
    ["PNG", "PNG image", "I"],
    ["HTML", "Web document", "H"],
  ],
  word: [
    ["PDF", "PDF document", "P"],
    ["XLSX", "Excel workbook", "X"],
    ["PPTX", "PowerPoint presentation", "S"],
    ["TXT", "Plain text", "T"],
    ["HTML", "Web document", "H"],
    ["RTF", "Rich text", "R"],
    ["ODT", "OpenDocument text", "O"],
    ["JPG", "JPEG image", "J"],
    ["PNG", "PNG image", "I"],
  ],
  excel: [
    ["PDF", "PDF document", "P"],
    ["DOCX", "Word document", "W"],
    ["PPTX", "PowerPoint presentation", "S"],
    ["CSV", "Comma-separated values", "C"],
    ["TXT", "Plain text", "T"],
    ["HTML", "Web document", "H"],
    ["ODS", "OpenDocument sheet", "O"],
    ["JPG", "JPEG image", "J"],
    ["PNG", "PNG image", "I"],
  ],
  powerpoint: [
    ["PDF", "PDF document", "P"],
    ["DOCX", "Word document", "W"],
    ["XLSX", "Excel workbook", "X"],
    ["TXT", "Plain text", "T"],
    ["JPG", "JPEG image", "J"],
    ["PNG", "PNG image", "I"],
    ["HTML", "Web document", "H"],
  ],
  text: [
    ["DOCX", "Word document", "W"],
    ["XLSX", "Excel workbook", "X"],
    ["PPTX", "PowerPoint presentation", "S"],
    ["HTML", "Web document", "H"],
    ["MD", "Markdown", "M"],
  ],
  imageJpg: [
    ["PDF", "PDF document", "P"],
    ["DOCX", "Word document", "W"],
    ["XLSX", "Excel workbook", "X"],
    ["PPTX", "PowerPoint presentation", "S"],
    ["PNG", "PNG image", "I"],
    ["WEBP", "Web image", "W"],
    ["BMP", "Bitmap image", "B"],
    ["TIFF", "TIFF image", "F"],
  ],
  imagePng: [
    ["PDF", "PDF document", "P"],
    ["DOCX", "Word document", "W"],
    ["XLSX", "Excel workbook", "X"],
    ["PPTX", "PowerPoint presentation", "S"],
    ["JPG", "JPEG image", "J"],
    ["WEBP", "Web image", "W"],
    ["BMP", "Bitmap image", "B"],
    ["TIFF", "TIFF image", "F"],
  ],
} as const;

function buildOptions(
  entries: readonly (readonly [string, string, string])[]
): FormatOption[] {
  return entries.map(([extension, name, symbol]) => ({
    extension,
    name,
    symbol,
  }));
}

export const formatCatalog: Record<string, FormatOption[]> = {
  pdf: buildOptions(formats.pdf),

  doc: buildOptions(formats.word),
  docx: buildOptions(formats.word),

  xls: buildOptions(formats.excel),
  xlsx: buildOptions(formats.excel),

  ppt: buildOptions(formats.powerpoint),
  pptx: buildOptions(formats.powerpoint),

  txt: buildOptions(formats.text),

  jpg: buildOptions(formats.imageJpg),
  jpeg: buildOptions(formats.imageJpg),
  png: buildOptions(formats.imagePng),
};

export function getAvailableFormats(inputExtension: string): FormatOption[] {
  return formatCatalog[inputExtension.toLowerCase().replace(".", "")] ?? [];
}
