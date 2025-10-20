import os
import re
import uuid
import shutil
from PyPDF2 import PdfReader
from PIL import Image
import pytesseract

def clean_text(t: str) -> str:
    t = re.sub(r"\n+", " ", t or "")
    t = re.sub(r"\s+", " ", t)
    t = re.sub(r"\s([?.!,¿])", r"\1", t)
    return t.strip()

def move_file(src_path: str, dest_folder: str) -> str:
    os.makedirs(dest_folder, exist_ok=True)  # crear carpeta si no existe
    filename = os.path.basename(src_path)
    dest_path = os.path.join(dest_folder, filename)
    shutil.move(src_path, dest_path)
    return dest_path

def extract_text_from_pdf(path: str) -> str:
    text_parts = []
    with open(path, "rb") as f:
        reader = PdfReader(f)
        for page in reader.pages:
            try:
                text_parts.append(page.extract_text() or "")
            except Exception:
                pass
    return clean_text(" ".join(text_parts))

def extract_text_from_image(path: str, lang: str = "spa") -> str:
    try:
        img = Image.open(path)
        raw = pytesseract.image_to_string(img, lang=lang)
        return clean_text(raw)
    except Exception:
        return ""

def extract_text(path: str) -> str:
    ext = os.path.splitext(path)[1].lower()
    if ext == ".pdf":
        return extract_text_from_pdf(path)
    elif ext in (".png", ".jpg", ".jpeg", ".tif", ".tiff", ".bmp", ".webp"):
        return extract_text_from_image(path, lang="spa")
    elif ext in (".txt", ".md"):
        try:
            with open(path, "r", encoding="utf-8", errors="ignore") as f:
                return clean_text(f.read())
        except Exception:
            return ""
    else:
        return ""

def iter_files_in_folder(folder_path: str):
    for root, _, files in os.walk(folder_path):
        for fn in files:
            yield os.path.join(root, fn)