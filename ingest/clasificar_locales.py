#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Clasificador de locales (.txt) desde un .zip según categorías predefinidas.
Autor: ChatGPT (para Miguel)
Uso:
  python clasificar_locales.py --zip locales_valdivia.zip --out ./salida
Opciones:
  --move    Mueve los archivos en vez de copiarlos.
  --dry-run Muestra qué haría sin escribir cambios.
"""

import argparse
import io
import os
import re
import shutil
import zipfile
from collections import defaultdict
from pathlib import Path
from typing import Dict, List, Optional, Tuple

# Categorías válidas
CATEGORIES = [
    "Todo",
    "Movilidad",
    "Servicios Privados",
    "Salud",
    "Tramites",
    "Anuncios y Noticias",
    "Recreacion y Cultura",
    "Servicios Publicos",
    "Comercio",
]

# -----------------------------
# Utilidades de parsing
# -----------------------------

FIELD_PATTERNS = {
    "nombre": re.compile(r"^\s*Nombre\s*:\s*(.+)$", re.IGNORECASE),
    "direccion": re.compile(r"^\s*Direcci[oó]n\s*:\s*(.+)$", re.IGNORECASE),
    "tipo": re.compile(r"^\s*Tipo\s*:\s*(.+)$", re.IGNORECASE),
    "rating": re.compile(r"^\s*Rating\s*:\s*(.+)$", re.IGNORECASE),
    "telefono": re.compile(r"^\s*Tel[eé]fono\s*:\s*(.+)$", re.IGNORECASE),
    "horario": re.compile(r"^\s*Horario\s*:\s*(.+)$", re.IGNORECASE),
    "web": re.compile(r"^\s*Web\s*:\s*(.+)$", re.IGNORECASE),
}

def parse_txt_content(text: str) -> Dict[str, str]:
    """Extrae campos del .txt con formato tipo:
    Nombre: X
    Dirección: Y
    Tipo: a, b, c
    """
    data = {}
    for line in text.splitlines():
        for key, pat in FIELD_PATTERNS.items():
            m = pat.match(line.strip())
            if m:
                data[key] = m.group(1).strip()
    # Normalizar tipos en lista
    tipos = []
    if "tipo" in data and data["tipo"]:
        # Tipos pueden venir separados por coma
        tipos = [t.strip().lower() for t in re.split(r"[,\|]", data["tipo"]) if t.strip()]
    data["tipos_list"] = tipos
    # Nombre en lower para matching
    data["nombre_lc"] = data.get("nombre", "").lower()
    return data

# -----------------------------
# Heurísticas de categorización
# -----------------------------

# Palabras clave por categoría (en nombre y en tipos)
KEYWORDS_NAME = {
    "Recreacion y Cultura": [
        "parque", "plaza", "museo", "biblioteca", "teatro", "cine", "estadio",
        "gimnasio", "gim", "arena", "cultural", "centro cultural", "zoológico",
        "zoologico", "acuario", "mirador", "club deportivo", "cancha",
    ],
    "Salud": [
        "clínica", "clinica", "hospital", "cesfam", "consultorio", "sapus",
        "sapu", "farmacia", "dentista", "odontología", "odontologia",
        "kinesiología", "kinesiologia", "veterinaria", "veterinary",
        "laboratorio clínico", "laboratorio clinico",
    ],
    "Servicios Publicos": [
        "municipalidad", "intendencia", "gobierno regional", "seremi", "serviu",
        "registro civil", "pdi", "carabineros", "bomberos", "juzgado",
        "tribun", "correos chile", "oficina chilexpress", "oficina chilexpress",
        "chilexpress", "oficina de partes", "gendarmería", "gendarmeria",
        "sii", "ips", "fonasa", "compin", "chile atiende", "chileatiende",
        "oficina municipal", "delegación presidencial", "delegacion presidencial",
    ],
    "Movilidad": [
        "terminal", "paradero", "estación", "estacion", "ferroviaria", "tren",
        "aeropuerto", "aeródromo", "aerodromo", "taxi", "colectivo", "uber",
        "bicicleta", "buses", "estacionamiento", "parking",
    ],
    "Tramites": [
        "notaría", "notaria", "notary", "registro civil", "servipag", "sii",
        "compin", "ips", "fonasa", "chileatiende", "consulado", "embajada",
        "oficina de trámites", "oficina de tramites", "recaudación", "recaudacion",
        "inscripción", "inscripcion", "certificado", "licencia de conducir",
    ],
    "Anuncios y Noticias": [
        "diario", "periódico", "periodico", "radio", "televisión", "television",
        "tvn", "mega", "canal", "bio bio", "noticias", "prensa",
    ],
    "Comercio": [
        "supermercado", "lider", "unimarc", "acuenta", "ok market", "tottus",
        "tienda", "shopping", "mall", "boutique", "panadería", "panaderia",
        "pastelería", "pasteleria", "ferretería", "ferreteria", "electrónica",
        "electronica", "librería", "libreria", "joyería", "joyeria", "zapatería",
        "zapateria", "mascotas", "minimarket", "almacén", "almacen",
        "restaurante", "restaurant", "cafetería", "cafeteria", "bar", "pub",
        "pizzería", "pizzeria", "sushi", "comida rápida", "comida rapida",
        "kiosco", "bazar",
    ],
    "Servicios Privados": [
        "electricista", "plomero", "gasfiter", "gasfíter", "cerrajero", "taller",
        "mecánico", "mecanico", "lavandería", "lavanderia", "peluquería", "peluqueria",
        "barbería", "barberia", "spa", "seguro", "aseguradora", "inmobiliaria",
        "corredora", "contabilidad", "abogado", "consultora", "cowork", "storage",
        "bodega", "imprenta", "fotocopia", "servicio técnico", "servicio tecnico",
        "telecom", "internet", "isapre", "afp",
    ],
}

# Mapeo de tipos de Google Places (types) a categoría
KEYWORDS_TYPES = {
    "Recreacion y Cultura": {
        "park", "museum", "library", "movie_theater", "stadium", "zoo",
        "art_gallery", "tourist_attraction", "amusement_park", "aquarium",
        "gym", "fitness_center",
    },
    "Salud": {
        "hospital", "doctor", "pharmacy", "dentist", "physiotherapist",
        "veterinary_care", "health", "drugstore",
    },
    "Servicios Publicos": {
        "city_hall", "local_government_office", "police", "fire_station",
        "post_office", "courthouse", "embassy",
    },
    "Movilidad": {
        "bus_station", "bus_stop", "taxi_stand", "subway_station",
        "train_station", "transit_station", "airport", "parking",
        "light_rail_station", "ferry_terminal",
    },
    "Tramites": {
        "courthouse", "embassy", "post_office", "finance", "accounting",
        "insurance_agency", "lawyer",
    },
    "Anuncios y Noticias": {
        "news", "publisher",
    },
    "Comercio": {
        "store", "supermarket", "shopping_mall", "department_store",
        "bakery", "cafe", "restaurant", "bar", "liquor_store",
        "home_goods_store", "hardware_store", "electronics_store",
        "convenience_store", "furniture_store", "book_store", "jewelry_store",
        "pet_store", "shoe_store", "clothing_store", "meal_takeaway", "meal_delivery",
    },
    "Servicios Privados": {
        "electrician", "plumber", "locksmith", "hair_care", "beauty_salon",
        "car_repair", "car_wash", "laundry", "real_estate_agency", "storage",
        "accounting", "insurance_agency",
    },
}

# Prioridad cuando varias categorías coinciden
CATEGORY_PRIORITY = [
    "Salud",
    "Servicios Publicos",
    "Tramites",
    "Movilidad",
    "Recreacion y Cultura",
    "Comercio",
    "Servicios Privados",
    "Anuncios y Noticias",
    "Todo",
]

def score_categories(nombre_lc: str, tipos: List[str]) -> Dict[str, int]:
    """Devuelve un score por categoría en base a nombre y tipos."""
    scores = defaultdict(int)
    # Por nombre
    for cat, kws in KEYWORDS_NAME.items():
        for kw in kws:
            if kw in nombre_lc:
                scores[cat] += 2  # nombre pesa más
    # Por tipos
    tset = set(tipos)
    for cat, tys in KEYWORDS_TYPES.items():
        inter = tset.intersection(tys)
        if inter:
            scores[cat] += len(inter)
    return scores

def choose_category(scores: Dict[str, int], tipos: List[str], nombre_lc: str) -> str:
    if not scores:
        # Reglas por defecto si no hay matches
        # Si el tipo contiene 'store' o restaurantes → Comercio
        if any(("store" in t or t in {"restaurant", "cafe", "bar", "shopping_mall", "supermarket"}) for t in tipos):
            return "Comercio"
        # Si contiene 'establishment' y nada más específico, caer en Servicios Privados
        if tipos and all(t in {"establishment", "point_of_interest"} for t in tipos):
            return "Servicios Privados"
        # Heurística por nombre: si contiene 'parque' o 'plaza' → Recreación
        if any(kw in nombre_lc for kw in ["parque", "plaza", "museo", "biblioteca"]):
            return "Recreacion y Cultura"
        # Último recurso
        return "Servicios Privados"

    # Ordenar por score y prioridad
    # Primero el score, luego la prioridad definida arriba
    best = sorted(scores.items(), key=lambda kv: (-kv[1], CATEGORY_PRIORITY.index(kv[0])))[0][0]
    return best

# -----------------------------
# Flujo principal
# -----------------------------

def ensure_dirs(root: Path) -> None:
    (root / "Todo").mkdir(parents=True, exist_ok=True)
    for c in CATEGORIES:
        (root / c).mkdir(parents=True, exist_ok=True)

def classify_file_content(text: str) -> str:
    data = parse_txt_content(text)
    nombre_lc = data.get("nombre_lc", "")
    tipos = data.get("tipos_list", [])
    scores = score_categories(nombre_lc, tipos)
    category = choose_category(scores, tipos, nombre_lc)
    return category

def process_zip(zip_path: Path, out_dir: Path, move: bool = False, dry_run: bool = False) -> List[Tuple[str, str]]:
    results = []
    ensure_dirs(out_dir)
    with zipfile.ZipFile(zip_path, 'r') as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            if not info.filename.lower().endswith(".txt"):
                continue
            # Leer contenido
            with zf.open(info, 'r') as f:
                raw = f.read()
            try:
                text = raw.decode('utf-8')
            except UnicodeDecodeError:
                text = raw.decode('latin-1', errors='ignore')
            category = classify_file_content(text)

            # Ruta de salida
            base_name = os.path.basename(info.filename)
            dest = out_dir / category / base_name

            results.append((info.filename, category))

            if dry_run:
                continue

            # Extraer a un tmp y luego mover/copiar
            with zf.open(info, 'r') as fsrc:
                file_bytes = fsrc.read()
            tmp_path = out_dir / "_tmp_extract"
            tmp_path.mkdir(exist_ok=True)
            tmp_file = tmp_path / base_name
            with open(tmp_file, "wb") as ft:
                ft.write(file_bytes)

            if move:
                # No se puede "mover" dentro del zip; simulamos mover: copiamos y no hacemos nada con el zip original
                shutil.move(str(tmp_file), str(dest))
            else:
                shutil.copy2(str(tmp_file), str(dest))
                tmp_file.unlink(missing_ok=True)

    return results

def process_folder(in_dir: Path, out_dir: Path, move: bool = False, dry_run: bool = False) -> List[Tuple[str, str]]:
    results = []
    ensure_dirs(out_dir)
    in_dir = in_dir.resolve()
    for root, _, files in os.walk(in_dir):
        for fn in files:
            if not fn.lower().endswith(".txt"):
                continue
            src = Path(root) / fn
            try:
                text = src.read_text(encoding="utf-8")
            except UnicodeDecodeError:
                text = src.read_text(encoding="latin-1", errors="ignore")
            category = classify_file_content(text)
            rel_name = str(src.relative_to(in_dir))
            results.append((rel_name, category))

            if dry_run:
                continue

            dest = out_dir / category / fn
            dest.parent.mkdir(parents=True, exist_ok=True)
            if move:
                shutil.move(str(src), str(dest))
            else:
                shutil.copy2(str(src), str(dest))
    return results

def main():
    ap = argparse.ArgumentParser(description="Clasifica archivos .txt de locales por categorías.")
    g = ap.add_mutually_exclusive_group(required=True)
    g.add_argument("--zip", type=str, help="Ruta al .zip con .txts")
    g.add_argument("--in", dest="in_dir", type=str, help="Carpeta con .txts")
    ap.add_argument("--out", type=str, required=True, help="Carpeta de salida con subcarpetas por categoría")
    ap.add_argument("--move", action="store_true", help="Mover archivos en vez de copiar")
    ap.add_argument("--dry-run", action="store_true", help="Solo mostrar, no escribir")
    args = ap.parse_args()

    out_dir = Path(args.out).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    if args.zip:
        zip_path = Path(args.zip).resolve()
        if not zip_path.exists():
            raise SystemExit(f"No existe el zip: {zip_path}")
        results = process_zip(zip_path, out_dir, move=args.move, dry_run=args.dry_run)
    else:
        in_dir = Path(args.in_dir).resolve()
        if not in_dir.exists():
            raise SystemExit(f"No existe la carpeta de entrada: {in_dir}")
        results = process_folder(in_dir, out_dir, move=args.move, dry_run=args.dry_run)

    # Resumen
    by_cat = defaultdict(int)
    for _, cat in results:
        by_cat[cat] += 1

    print("\n=== RESUMEN DE CLASIFICACIÓN ===")
    total = 0
    for cat in CATEGORIES:
        n = by_cat.get(cat, 0)
        total += n
        print(f"{cat:22s}: {n}")
    print(f"{'TOTAL':22s}: {total}")
    print("\nEjemplos (hasta 20):")
    for i, (name, cat) in enumerate(results[:20]):
        print(f" - {name}  ->  {cat}")

if __name__ == "__main__":
    main()
