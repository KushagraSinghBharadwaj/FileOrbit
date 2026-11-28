import sys
from pathlib import Path

import pdfplumber
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter


def safe_value(value):
    if value is None:
        return None

    value = str(value).strip()

    # Prevent extracted PDF text from becoming an Excel formula.
    if value.startswith(("=", "+", "-", "@")):
        value = "'" + value

    return value if value else None


def extract_tables(input_path, output_path):
    input_path = Path(input_path)
    output_path = Path(output_path)

    if not input_path.is_file():
        raise RuntimeError("The selected PDF does not exist.")

    workbook = Workbook()
    default_sheet = workbook.active
    workbook.remove(default_sheet)

    table_count = 0

    with pdfplumber.open(str(input_path)) as pdf:
        if not pdf.pages:
            raise RuntimeError("The PDF contains no readable pages.")

        for page_number, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables()

            # Retry with text-based detection for borderless tables.
            if not tables:
                tables = page.extract_tables(table_settings={
                    "vertical_strategy": "text",
                    "horizontal_strategy": "text",
                    "min_words_vertical": 2,
                    "min_words_horizontal": 1,
                    "intersection_tolerance": 5,
                })

            for table_number, table in enumerate(tables, start=1):
                rows = [
                    [safe_value(cell) for cell in row]
                    for row in table
                    if row and any(cell is not None and str(cell).strip() for cell in row)
                ]

                if not rows:
                    continue

                table_count += 1
                sheet_name = f"Page{page_number}_Table{table_number}"
                sheet = workbook.create_sheet(sheet_name[:31])

                max_columns = max(len(row) for row in rows)

                for row_index, row in enumerate(rows, start=1):
                    padded_row = row + [None] * (max_columns - len(row))
                    sheet.append(padded_row)

                    if row_index == 1:
                        for cell in sheet[row_index]:
                            cell.font = Font(bold=True, color="FFFFFF")
                            cell.fill = PatternFill(
                                fill_type="solid",
                                fgColor="245A83"
                            )
                            cell.alignment = Alignment(
                                vertical="center",
                                wrap_text=True
                            )

                sheet.freeze_panes = "A2"
                sheet.auto_filter.ref = sheet.dimensions

                for column_index in range(1, max_columns + 1):
                    letter = get_column_letter(column_index)
                    max_length = 0

                    for cell in sheet[letter]:
                        text = "" if cell.value is None else str(cell.value)
                        max_length = max(max_length, len(text))

                    sheet.column_dimensions[letter].width = min(
                        max(max_length + 2, 12), 45
                    )

    if table_count == 0:
        raise RuntimeError(
            "No extractable tables were found. This PDF may contain only "
            "scanned images or a layout that needs OCR/table recognition."
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    workbook.save(str(output_path))

    if not output_path.is_file() or output_path.stat().st_size == 0:
        raise RuntimeError("Excel workbook could not be created.")

    print(
        f"Successfully extracted {table_count} table(s) "
        f"into {output_path}"
    )


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: pdf_to_excel.py INPUT.pdf OUTPUT.xlsx", file=sys.stderr)
        sys.exit(2)

    try:
        extract_tables(sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f"PDF-to-Excel conversion failed: {error}", file=sys.stderr)
        sys.exit(1)
