import sys
import os
import tempfile
import zipfile
from pathlib import Path

import pymupdf
from pptx import Presentation
from pptx.util import Emu

def convert_pdf_to_pptx(input_path, output_path):
    source = Path(input_path)
    destination = Path(output_path)

    if not source.is_file():
        raise FileNotFoundError("The selected PDF does not exist.")

    destination.parent.mkdir(parents=True, exist_ok=True)

    pdf = pymupdf.open(str(source))

    try:
        if pdf.page_count == 0:
            raise ValueError("The PDF contains no pages.")

        first_page = pdf[0]
        first_rect = first_page.rect

        if first_rect.width <= 0 or first_rect.height <= 0:
            raise ValueError("The PDF has an invalid page size.")

        presentation = Presentation()

        # PowerPoint uses one presentation-wide slide size.
        # Use the first PDF page's dimensions.
        presentation.slide_width = Emu(int(first_rect.width * 12700))
        presentation.slide_height = Emu(int(first_rect.height * 12700))

        blank_layout = presentation.slide_layouts[6]

        with tempfile.TemporaryDirectory(prefix="fileorbit_pdf_pptx_") as temp:
            temp_dir = Path(temp)

            for index, page in enumerate(pdf):
                image_path = temp_dir / f"page_{index + 1}.png"

                pixmap = page.get_pixmap(
                    matrix=pymupdf.Matrix(2.5, 2.5),
                    alpha=False
                )
                pixmap.save(str(image_path))

                slide = presentation.slides.add_slide(blank_layout)

                # Fit each page inside the slide without distortion.
                image_width, image_height = pixmap.width, pixmap.height
                slide_width = presentation.slide_width
                slide_height = presentation.slide_height

                scale = min(
                    slide_width / image_width,
                    slide_height / image_height
                )

                fitted_width = int(image_width * scale)
                fitted_height = int(image_height * scale)

                left = int((slide_width - fitted_width) / 2)
                top = int((slide_height - fitted_height) / 2)

                slide.shapes.add_picture(
                    str(image_path),
                    left,
                    top,
                    width=fitted_width,
                    height=fitted_height
                )

        presentation.save(str(destination))

    finally:
        pdf.close()

    if not destination.is_file() or destination.stat().st_size == 0:
        raise RuntimeError("PowerPoint output was not created correctly.")

    # Verify that the resulting PPTX is a valid ZIP-based Office file.
    with zipfile.ZipFile(destination, "r") as archive:
        if archive.testzip() is not None:
            raise RuntimeError("The generated PowerPoint file is corrupted.")

        if "ppt/presentation.xml" not in archive.namelist():
            raise RuntimeError("The generated file is not a valid PowerPoint presentation.")

    print(f"SUCCESS: Created {destination}")
    print(f"Slides: {pdf_page_count(source)}")

def pdf_page_count(path):
    with pymupdf.open(str(path)) as document:
        return document.page_count

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: pdf_to_pptx.py input.pdf output.pptx", file=sys.stderr)
        sys.exit(2)

    try:
        convert_pdf_to_pptx(sys.argv[1], sys.argv[2])
    except Exception as error:
        print(f"PDF-to-PPTX conversion failed: {error}", file=sys.stderr)
        sys.exit(1)