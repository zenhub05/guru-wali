"""Parse sheet `DATA BASE` dari workbook Guru Wali.

Label dicari berdasarkan teks (kolom E), bukan alamat sel tetap, supaya baris yang
bergeser tidak membuat data salah tempat. Header siswa dicari dari teks `NIS` +
`NAMA SISWA`.
"""

from dataclasses import dataclass, field
from io import BytesIO
import zipfile

import openpyxl
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils.exceptions import InvalidFileException

SHEET = "DATA BASE"
MAX_BYTES = 5 * 1024 * 1024
MAX_UNCOMPRESSED_BYTES = 50 * 1024 * 1024

SEKOLAH_MAX = {
    "nama_sekolah": 200,
    "npsn": 30,
    "alamat": 300,
    "kode_pos": 10,
    "desa": 100,
    "kecamatan": 100,
    "kabupaten": 100,
    "provinsi": 100,
    "email": 120,
    "nama_kepala_sekolah": 200,
    "nip_kepala_sekolah": 40,
}
GURU_MAX = {"nama": 200, "nip": 40, "email": 120, "hp": 40}
SISWA_MAX = {"nis": 30, "nama": 200, "kelas": 50}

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


def _section(
    rows: list[tuple],
    start_label: str,
    stop_label: str | None,
    labels: dict,
    limits: dict[str, int] | None = None,
) -> dict[str, str]:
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
                field_name = labels[key]
                val = _value_right_of(row, col)
                if limits and field_name in limits:
                    val = val[: limits[field_name]]
                out[field_name] = val
    return {k: v for k, v in out.items() if v}


def load_rows(data: bytes) -> list[tuple]:
    if len(data) > MAX_BYTES:
        raise ImportFileError("Ukuran file melebihi 5 MB")
    if not data.startswith(b"PK"):
        raise ImportFileError("File bukan .xlsx yang valid")
    try:
        with zipfile.ZipFile(BytesIO(data)) as zf:
            if sum(info.file_size for info in zf.infolist()) > MAX_UNCOMPRESSED_BYTES:
                raise ImportFileError("Ukuran isi file Excel terlalu besar")
    except zipfile.BadZipFile as exc:
        raise ImportFileError("File bukan .xlsx yang valid") from exc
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
    sekolah = _section(rows, "data sekolah", "data guru wali", SEKOLAH_LABELS, SEKOLAH_MAX)
    guru = _section(rows, "data guru wali", None, GURU_LABELS, GURU_MAX)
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
        if len(nis) > SISWA_MAX["nis"]:
            result.errors.append({"baris": excel_row, "pesan": f"NIS melebihi {SISWA_MAX['nis']} karakter"})
            continue
        if len(nama) > SISWA_MAX["nama"]:
            result.errors.append({"baris": excel_row, "pesan": f"Nama siswa melebihi {SISWA_MAX['nama']} karakter"})
            continue
        if len(kelas) > SISWA_MAX["kelas"]:
            result.errors.append({"baris": excel_row, "pesan": f"Kelas melebihi {SISWA_MAX['kelas']} karakter"})
            continue
        if nis in seen:
            result.errors.append({"baris": excel_row, "pesan": f"NIS {nis} muncul lebih dari sekali"})
            continue
        seen.add(nis)
        result.siswa.append({"nis": nis, "nama": nama, "kelas": kelas})

    if not result.siswa:
        result.errors.insert(0, {"baris": 0, "pesan": "0 baris siswa ditemukan di sheet DATA BASE"})
    return result


def build_siswa_template(rows: int = 36) -> bytes:
    """Bangun template Excel impor siswa sesuai kolom UI Data Siswa dan tabel `siswa`."""
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = SHEET

    headers = ["NO", "NIS", "NAMA SISWA", "KELAS"]
    widths = {"A": 6, "B": 18, "C": 36, "D": 18}
    thin = Side(style="thin", color="CBD5E1")
    border = Border(left=thin, right=thin, top=thin, bottom=thin)
    header_fill = PatternFill(start_color="EDE9FE", end_color="EDE9FE", fill_type="solid")
    header_font = Font(bold=True, color="1E1B4B")

    ws.append(headers)
    for col_idx, col_letter in enumerate(("A", "B", "C", "D"), start=1):
        cell = ws.cell(row=1, column=col_idx)
        cell.font = header_font
        cell.fill = header_fill
        cell.alignment = Alignment(horizontal="center", vertical="center")
        cell.border = border
        ws.column_dimensions[col_letter].width = widths[col_letter]
    ws.row_dimensions[1].height = 24

    for idx in range(1, rows + 1):
        r = idx + 1
        no_cell = ws.cell(row=r, column=1, value=idx)
        no_cell.alignment = Alignment(horizontal="center", vertical="center")
        no_cell.border = border
        for col_idx in (2, 3, 4):
            c = ws.cell(row=r, column=col_idx)
            c.number_format = "@"
            c.border = border

    ws.freeze_panes = "A2"
    buf = BytesIO()
    wb.save(buf)
    return buf.getvalue()
