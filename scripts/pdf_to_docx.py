import sys
from pathlib import Path
from pdf2docx import Converter

def convert_pdf_to_docx(input_path, output_path):
    source = Path(input_path)
    destination = Path(output_path)

    if not source.is_file():
        raise RuntimeError("The selected PDF does not exist.")

    destination.parent.mkdir(parents=True, exist_ok=True)

    converter = None
    try:
        converter = Converter(str(source))
        converter.convert(str(destination), start=0, end=None)
    finally:
        if converter is not None:
            converter.close()

    if not destination.is_file() or destination.stat().st_size == 0:
        raise RuntimeError("The DOCX file was not created successfully.")

    print(f"Converted PDF to DOCX: {destination}")

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: pdf_to_docx.py INPUT.pdf OUTPUT.docx", file=sys.stderr)
        sys.exit(2)

    try:
        convert_pdf_to_docx(sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f"PDF-to-DOCX conversion failed: {error}", file=sys.stderr)
        sys.exit(1)