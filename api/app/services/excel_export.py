from datetime import date, time
from io import BytesIO

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
from openpyxl.utils import get_column_letter

BIMBINGAN_HEADER = [
    "NO", "TANGGAL", "NAMA SISWA", "KELAS", "JENIS BIMBINGAN", "CATATAN BIMBINGAN",
    "TINDAK LANJUT", "STATUS BIMBINGAN", "TAHUN AJARAN", "SEMESTER",
]
JURNAL_HEADER = [
    "NO", "TANGGAL", "WAKTU", "SISWA / KELOMPOK", "FOKUS PENDAMPINGAN", "TOPIK",
    "TINDAK LANJUT", "WAKTU (MENIT)", "TAHUN AJARAN", "SEMESTER",
]
_FORMULA_PREFIX = ("=", "+", "-", "@", "\t", "\r")


def _safe(value):
    """Teks yang diawali karakter formula diberi apostrof agar Excel tidak mengeksekusinya."""
    if isinstance(value, str) and value.startswith(_FORMULA_PREFIX):
        return "'" + value
    return value


def _fill(ws, header: list[str], rows: list[list]) -> None:
    ws.append(header)
    for cell in ws[1]:
        cell.font = Font(bold=True)
    for row in rows:
        ws.append([_safe(v) for v in row])
    for row in ws.iter_rows(min_row=2):
        for cell in row:
            if isinstance(cell.value, date):
                cell.number_format = "DD-MM-YYYY"
            elif isinstance(cell.value, time):
                cell.number_format = "HH:MM"
            elif isinstance(cell.value, str):
                cell.alignment = Alignment(wrap_text=True, vertical="top")
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(header))}{max(ws.max_row, 1)}"
    for idx, _ in enumerate(header, start=1):
        letter = get_column_letter(idx)
        longest = max((len(str(c.value)) for c in ws[letter] if c.value is not None), default=0)
        ws.column_dimensions[letter].width = min(max(longest + 2, 10), 60)


def build_workbook(bimbingan: list[list], jurnal: list[list]) -> bytes:
    wb = Workbook()
    ws_b = wb.active
    ws_b.title = "Bimbingan"
    _fill(ws_b, BIMBINGAN_HEADER, bimbingan)
    _fill(wb.create_sheet("Jurnal"), JURNAL_HEADER, jurnal)
    buf = BytesIO()
    wb.save(buf)
    return buf.getvalue()
