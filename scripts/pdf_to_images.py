import sys
from pathlib import Path

import pymupdf

def convert_pdf_to_images(input_path, first_output_path):
    source = Path(input_path)
    first_output = Path(first_output_path)

    if not source.is_file():
        raise FileNotFoundError("The selected PDF does not exist.")

    extension = first_output.suffix.lower()

    if extension not in (".jpg", ".jpeg", ".png"):
        raise ValueError("Only JPG and PNG output formats are supported.")

    output_dir = first_output.parent
    output_dir.mkdir(parents=True, exist_ok=True)

    pdf = pymupdf.open(str(source))
    generated_files = []

    try:
        if pdf.page_count == 0:
            raise ValueError("The PDF contains no pages.")

        stem = first_output.stem

        for index, page in enumerate(pdf):
            if index == 0:
                output_path = first_output
            else:
                output_path = output_dir / f"{stem}_page_{index + 1}{extension}"

            # Render at approximately 144 DPI for clear output.
            pixmap = page.get_pixmap(
                matrix=pymupdf.Matrix(2, 2),
                alpha=False
            )

            if extension in (".jpg", ".jpeg"):
                pixmap.save(str(output_path), jpg_quality=95)
            else:
                pixmap.save(str(output_path))

            if not output_path.is_file() or output_path.stat().st_size == 0:
                raise RuntimeError(f"Failed to create page {index + 1}.")

            generated_files.append(output_path)

        print(f"SUCCESS: Exported {len(generated_files)} PDF pages.")
        print(f"Output folder: {output_dir}")
        print(f"First image: {generated_files[0]}")

        return len(generated_files)

    except Exception:
        # Remove incomplete output files if conversion fails.
        for file_path in generated_files:
            try:
                file_path.unlink(missing_ok=True)
            except OSError:
                pass
        raise

    finally:
        pdf.close()

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(
            "Usage: pdf_to_images.py input.pdf output.jpg|output.png",
            file=sys.stderr
        )
        sys.exit(2)

    try:
        convert_pdf_to_images(sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f"PDF-to-image conversion failed: {error}", file=sys.stderr)
        sys.exit(1)