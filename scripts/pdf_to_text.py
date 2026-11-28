import sys
from pathlib import Path

import pdfplumber


def extract_text(input_path, output_path):
    source = Path(input_path)
    destination = Path(output_path)

    if not source.is_file():
        raise RuntimeError("The selected PDF does not exist.")

    page_texts = []

    with pdfplumber.open(str(source)) as pdf:
        for page_number, page in enumerate(pdf.pages, start=1):
            text = page.extract_text(layout=False)

            if text and text.strip():
                page_texts.append(
                    f"========== PAGE {page_number} ==========\n\n{text.strip()}"
                )

    if not page_texts:
        raise RuntimeError(
            "No selectable text was found. This PDF may be scanned and require OCR."
        )

    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_text(
        "\n\n".join(page_texts) + "\n",
        encoding="utf-8"
    )

    if not destination.is_file() or destination.stat().st_size == 0:
        raise RuntimeError("The TXT file could not be created.")

    print(f"Extracted text from {len(page_texts)} page(s).")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: pdf_to_text.py INPUT.pdf OUTPUT.txt", file=sys.stderr)
        sys.exit(2)

    try:
        extract_text(sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f"PDF-to-TXT conversion failed: {error}", file=sys.stderr)
        sys.exit(1)
