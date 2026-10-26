"""Parse sheet `DATA BASE` dari workbook Guru Wali.

Label dicari berdasarkan teks (kolom E), bukan alamat sel tetap, supaya baris yang
bergeser tidak membuat data salah tempat. Header siswa dicari dari teks `NIS` +
`NAMA SISWA`.
"""

from dataclasses import dataclass, field
from io import BytesIO

import openpyxl
from openpyxl.utils.exceptions import InvalidFileException

SHEET = "DATA BASE"
MAX_BYTES = 5 * 1024 * 1024

SEKOLAH_LABELS = {
    "nama sekolah": "nama_sekolah",
    "npsn": "npsn",
    "alamat sekolah": "alamat",
    "kode pos": "kode_pos",
    "desa / kelurahan": "desa",
    "kecamatan": "kecamatan",
    "kabupaten / kota": "kabupaten",
    "provinsi": "provinsi",
    "e-mail": "email",
    "nama kepala sekolah": "nama_kepala_sekolah",
    "nip": "nip_kepala_sekolah",
}
GURU_LABELS = {"nama guru": "nama", "nip": "nip", "email": "email", "hp/wa": "hp"}


class ImportFileError(ValueError):
    """File tidak bisa dibaca sebagai workbook Guru Wali."""


@dataclass
class ParsedWorkbook:
    sekolah: dict[str, str] | None
    guru: dict[str, str] | None
    siswa: list[dict[str, str]] = field(default_factory=list)
    siswa_skip: int = 0
    errors: list[dict] = field(default_factory=list)


def _text(value) -> str:
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    return " ".join(str(value).split())


def _norm(value) -> str:
    return _text(value).lower()


def _value_right_of(row: tuple, col: int) -> str:
    """Nilai pertama di kanan label, melewati sel kosong dan titik dua."""
    for cell in row[col + 1 : col + 5]:
        text = _text(cell)
        if text and text != ":":
            return text
    return ""


def _section(rows: list[tuple], start_label: str, stop_label: str | None, labels: dict) -> dict[str, str]:
    out: dict[str, str] = {}
    inside = False
    for row in rows:
        for col, cell in enumerate(row):
            key = _norm(cell)
            if key == start_label:
                inside = True
            elif stop_label and key == stop_label:
                inside = False
            elif inside and key in labels and labels[key] not in out:
                out[labels[key]] = _value_right_of(row, col)
    return {k: v for k, v in out.items() if v}


def load_rows(data: bytes) -> list[tuple]:
    if len(data) > MAX_BYTES:
        raise ImportFileError("Ukuran file melebihi 5 MB")
    if not data.startswith(b"PK"):
        raise ImportFileError("File bukan .xlsx yang valid")
    try:
        wb = openpyxl.load_workbook(BytesIO(data), read_only=True, data_only=True)
    except (InvalidFileException, KeyError, OSError, ValueError) as exc:
        raise ImportFileError("File bukan .xlsx yang valid") from exc
    try:
        if SHEET not in wb.sheetnames:
            raise ImportFileError(f"Sheet '{SHEET}' tidak ditemukan di file")
        return [tuple(r) for r in wb[SHEET].iter_rows(values_only=True)]
    finally:
        wb.close()


def parse_workbook(data: bytes) -> ParsedWorkbook:
    rows = load_rows(data)
    sekolah = _section(rows, "data sekolah", "data guru wali", SEKOLAH_LABELS)
    guru = _section(rows, "data guru wali", None, GURU_LABELS)
    result = ParsedWorkbook(sekolah=sekolah or None, guru=guru or None)

    header = None
    for idx, row in enumerate(rows):
        names = [_norm(c) for c in row]
        if "nis" in names and "nama siswa" in names:
            header = (idx, names.index("nis"), names.index("nama siswa"),
                      names.index("kelas") if "kelas" in names else None)
            break
    if header is None:
        result.errors.append({"baris": 0, "pesan": "Header kolom NIS / NAMA SISWA tidak ditemukan"})
        return result

    head_idx, c_nis, c_nama, c_kelas = header
    seen: set[str] = set()
    for idx in range(head_idx + 1, len(rows)):
        row = rows[idx]
        excel_row = idx + 1

        def cell(c):
            return _text(row[c]) if c is not None and c < len(row) else ""

        nis, nama, kelas = cell(c_nis), cell(c_nama), cell(c_kelas)
        if not nis and not nama:
            result.siswa_skip += 1
            continue
        if not nis or not nama:
            kurang = "NIS" if not nis else "nama siswa"
            result.errors.append({"baris": excel_row, "pesan": f"{kurang} kosong"})
            continue
        if not kelas:
            result.errors.append({"baris": excel_row, "pesan": f"Kelas kosong untuk NIS {nis}"})
            continue
        if nis in seen:
            result.errors.append({"baris": excel_row, "pesan": f"NIS {nis} muncul lebih dari sekali"})
            continue
        seen.add(nis)
        result.siswa.append({"nis": nis, "nama": nama, "kelas": kelas})

    if not result.siswa:
        result.errors.insert(0, {"baris": 0, "pesan": "0 baris siswa ditemukan di sheet DATA BASE"})
    return result
