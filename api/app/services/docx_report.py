"""Bangun dokumen Word (.docx) lengkap sesuai struktur Jurnal.docx:
Cover (portrait) + Lampiran A & B Bimbingan (landscape) + Dokumentasi Foto (kelompok & individu).
"""

from io import BytesIO
from pathlib import Path

from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Pt, RGBColor


def _add_behind_page_image(paragraph, image_path: Path, width_cm: float, height_cm: float) -> None:
    """Sematkan gambar full-page di belakang teks pada halaman cover."""
    run = paragraph.add_run()
    inline = run.add_picture(str(image_path), width=Cm(width_cm), height=Cm(height_cm))
    blip = inline._inline.find(".//" + qn("a:blip"))
    r_id = blip.get(qn("r:embed")) if blip is not None else None
    if not r_id:
        return
    cx = int(Cm(width_cm))
    cy = int(Cm(height_cm))
    anchor = parse_xml(
        f'<wp:anchor {nsdecls("wp", "a", "pic", "r")} '
        f'distT="0" distB="0" distL="0" distR="0" simplePos="0" '
        f'relativeHeight="1" behindDoc="1" locked="0" layoutInCell="1" allowOverlap="1">'
        f'<wp:simplePos x="0" y="0"/>'
        f'<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>'
        f'<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>'
        f'<wp:extent cx="{cx}" cy="{cy}"/>'
        f'<wp:effectExtent l="0" t="0" r="0" b="0"/>'
        f'<wp:wrapNone/>'
        f'<wp:docPr id="9001" name="CoverBackground"/>'
        f'<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="0"/></wp:cNvGraphicFramePr>'
        f'<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
        f'<pic:pic><pic:nvPicPr><pic:cNvPr id="9002" name="cover-bg.png"/><pic:cNvPicPr/></pic:nvPicPr>'
        f'<pic:blipFill><a:blip r:embed="{r_id}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
        f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm>'
        f'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
        f'</pic:pic></a:graphicData></a:graphic>'
        f'</wp:anchor>'
    )
    drawing = inline._inline.getparent()
    drawing.remove(inline._inline)
    drawing.append(anchor)


def _set_cell(cell, text: str, bold: bool = False, align=WD_ALIGN_PARAGRAPH.LEFT, size: int = 9) -> None:
    cell.text = ""
    p = cell.paragraphs[0]
    p.alignment = align
    run = p.add_run(text)
    run.bold = bold
    run.font.size = Pt(size)
    run.font.name = "Times New Roman"


def _add_table(doc: Document, headers: list[str], rows: list[list[str]], col_widths: list[float]) -> None:
    tbl = doc.add_table(rows=1, cols=len(headers))
    tbl.style = "Table Grid"
    for i, h in enumerate(headers):
        _set_cell(tbl.rows[0].cells[i], h, bold=True, align=WD_ALIGN_PARAGRAPH.CENTER)
        tbl.rows[0].cells[i].width = Cm(col_widths[i])
    for row in rows:
        tr = tbl.add_row()
        for i, val in enumerate(row):
            _set_cell(tr.cells[i], str(val))
            tr.cells[i].width = Cm(col_widths[i])


def _add_photo_grid(doc: Document, photos: list[dict], cols: int, width_cm: float) -> None:
    if not photos:
        p = doc.add_paragraph("Belum ada dokumentasi foto pada periode ini.")
        p.runs[0].italic = True
        return
    num_rows = (len(photos) + cols - 1) // cols
    tbl = doc.add_table(rows=num_rows, cols=cols)
    for idx, photo in enumerate(photos):
        r, c = divmod(idx, cols)
        cell = tbl.rows[r].cells[c]
        cell.text = ""
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        path = Path(photo["path"])
        if path.is_file():
            run = p.add_run()
            run.add_picture(str(path), width=Cm(width_cm))
        if photo.get("caption"):
            cap = cell.add_paragraph(photo["caption"])
            cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
            cap.runs[0].font.size = Pt(8.5)


def build_dokumen_docx(ctx: dict) -> bytes:
    doc = Document()
    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(11)

    # --- SECTION 1: COVER (Portrait A4 — desain Jurnal.docx) ---
    s1 = doc.sections[0]
    s1.page_width, s1.page_height = Cm(21.0), Cm(29.7)
    s1.top_margin = Cm(0.6)
    s1.bottom_margin = Cm(1.8)
    s1.left_margin = Cm(1.6)
    s1.right_margin = Cm(1.6)

    cover = ctx.get("cover") or {}
    p_bg = doc.add_paragraph()
    p_bg.paragraph_format.space_before = Pt(0)
    p_bg.paragraph_format.space_after = Pt(0)
    bg_png = Path(cover["bg_png_path"]) if cover.get("bg_png_path") else None
    if bg_png and bg_png.is_file():
        _add_behind_page_image(p_bg, bg_png, width_cm=21.0, height_cm=29.7)

    # Baris logo atas: Merdeka Mengajar + Tut Wuri (kiri) & SMK Negeri 1 Jogonalan (kanan)
    logo_tbl = doc.add_table(rows=1, cols=2)
    logo_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    c_l, c_r = logo_tbl.rows[0].cells
    c_l.width, c_r.width = Cm(12.2), Cm(5.6)
    c_l.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    c_r.vertical_alignment = WD_ALIGN_VERTICAL.CENTER

    p_l = c_l.paragraphs[0]
    p_l.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p_l.paragraph_format.space_before = Pt(0)
    p_l.paragraph_format.space_after = Pt(0)
    for key, h_cm in (("merdeka_path", 2.0), ("tut_wuri_path", 1.75)):
        if cover.get(key) and Path(cover[key]).is_file():
            run = p_l.add_run()
            run.add_picture(cover[key], height=Cm(h_cm))
            p_l.add_run("  ")

    p_r = c_r.paragraphs[0]
    p_r.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    p_r.paragraph_format.space_before = Pt(0)
    p_r.paragraph_format.space_after = Pt(0)
    if cover.get("logo_smk_path") and Path(cover["logo_smk_path"]).is_file():
        p_r.add_run().add_picture(cover["logo_smk_path"], height=Cm(2.25))

    # Judul utama: JURNAL / GURU WALI (Times New Roman 46pt Bold #093358)
    for idx, line in enumerate(("JURNAL", "GURU WALI")):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(58 if idx == 0 else 0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.08
        r = p.add_run(line)
        r.bold = True
        r.font.name = "Times New Roman"
        r.font.size = Pt(46)
        r.font.color.rgb = RGBColor(0x09, 0x33, 0x58)

    # Subjudul & Tahun Ajaran (Times New Roman 20pt #4E4E4E)
    cover_sub = ctx.get("subjudul") or (f"Semester {ctx['semester_label']}" if ctx.get("semester_label") else "")
    if cover_sub:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(14)
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(cover_sub)
        r.font.name = "Times New Roman"
        r.font.size = Pt(20)
        r.font.color.rgb = RGBColor(0x4E, 0x4E, 0x4E)

    ta_label = ctx.get("tahun_ajaran_label") or ctx.get("periode") or ""
    if ta_label:
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(f"Tahun Ajaran {ta_label}")
        r.font.name = "Times New Roman"
        r.font.size = Pt(20)
        r.font.color.rgb = RGBColor(0x4E, 0x4E, 0x4E)

    # Ilustrasi tumpukan buku di tengah
    if cover.get("books_path") and Path(cover["books_path"]).is_file():
        p_books = doc.add_paragraph()
        p_books.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_books.paragraph_format.space_before = Pt(28)
        p_books.paragraph_format.space_after = Pt(28)
        p_books.add_run().add_picture(cover["books_path"], width=Cm(7.2))

    # Blok Penyusun (Times New Roman 16.5pt #2F2F33)
    p_disusun = doc.add_paragraph()
    p_disusun.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_disusun.paragraph_format.space_before = Pt(18)
    p_disusun.paragraph_format.space_after = Pt(6)
    r_d = p_disusun.add_run("Disusun oleh :")
    r_d.font.name = "Times New Roman"
    r_d.font.size = Pt(16.5)
    r_d.font.color.rgb = RGBColor(0x2F, 0x2F, 0x33)

    for label, val in (
        ("Nama", ctx["guru"].get("nama") or "...................................."),
        ("NIP   ", ctx["guru"].get("nip") or "...................................."),
    ):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(2)
        r = p.add_run(f"{label} : {val}")
        r.font.name = "Times New Roman"
        r.font.size = Pt(16.5)
        r.font.color.rgb = RGBColor(0x2F, 0x2F, 0x33)

    # --- SECTION 2: LAMPIRAN A, LAMPIRAN B, & FOTO (Landscape A4) ---
    s2 = doc.add_section(WD_SECTION.NEW_PAGE)
    s2.orientation = WD_ORIENT.LANDSCAPE
    s2.page_width, s2.page_height = Cm(29.7), Cm(21.0)
    s2.top_margin = s2.bottom_margin = s2.left_margin = s2.right_margin = Cm(1.8)

    # LAMPIRAN A
    h_a = doc.add_paragraph()
    r_a = h_a.add_run("LAMPIRAN A : IDENTITAS MURID DAMPINGAN")
    r_a.bold = True
    r_a.font.size = Pt(12)

    siswa_rows = [
        [
            str(i),
            s["nama"],
            s["nis"],
            s["kelas"],
            str(s["jumlah_bimbingan"]),
            s["status_terakhir"] or "Belum Dibimbing",
        ]
        for i, s in enumerate(ctx["siswa_list"], start=1)
    ]
    _add_table(
        doc,
        ["No.", "Nama Murid", "NIS / NISN", "Kelas", "Jumlah Bimbingan", "Status Terakhir"],
        siswa_rows or [["-", "Belum ada data siswa aktif", "", "", "", ""]],
        [1.5, 8.0, 3.8, 3.8, 3.5, 5.5],
    )

    # LAMPIRAN B
    doc.add_page_break()
    h_b = doc.add_paragraph()
    r_b = h_b.add_run("LAMPIRAN B : FORMAT PELAPORAN SEMESTER GURU WALI")
    r_b.bold = True
    r_b.font.size = Pt(12)

    meta = doc.add_paragraph()
    meta.add_run(f"Nama Guru Wali : {ctx['guru'].get('nama', '')}\n")
    meta.add_run(f"Kelas / Murid Dampingan : {ctx.get('kelas_label') or '-'}\n")
    meta.add_run(f"Semester : {ctx.get('semester_label') or 'Semua'}\n")
    meta.add_run(f"Tahun Ajaran : {ctx.get('tahun_ajaran_label') or 'Semua'}")

    p1 = doc.add_paragraph()
    p1.add_run("1. Rekapitulasi Pertemuan").bold = True
    rekap_rows = [
        [r["bulan"], f"{r['jumlah']}x", r["format"], str(r["siswa_terlibat"])]
        for r in ctx["rekap_bulanan"]
    ]
    _add_table(
        doc,
        ["Bulan", "Jumlah Pertemuan", "Format (Individu / Kelompok)", "Total Siswa Terlibat"],
        rekap_rows or [["-", "0x", "-", "0"]],
        [6.0, 5.0, 9.5, 5.6],
    )

    p2 = doc.add_paragraph()
    p2.paragraph_format.space_before = Pt(10)
    p2.add_run("2. Rincian Catatan Bimbingan").bold = True
    bim_rows = [
        [
            str(i),
            b["tanggal"],
            b["nama_siswa"],
            b["kelas"],
            b["jenis"],
            b["catatan"],
            b["tindak_lanjut"],
            b["status"],
        ]
        for i, b in enumerate(ctx["bimbingan_rows"], start=1)
    ]
    _add_table(
        doc,
        ["No", "Tanggal", "Nama Siswa", "Kelas", "Jenis Bimbingan", "Catatan", "Tindak Lanjut", "Status"],
        bim_rows or [["-", "Belum ada catatan bimbingan pada periode ini", "", "", "", "", "", ""]],
        [1.2, 2.6, 4.2, 2.5, 3.6, 5.2, 4.2, 2.6],
    )

    # Blok Tanda Tangan
    doc.add_paragraph()
    ttd = doc.add_table(rows=1, cols=2)
    c_left, c_right = ttd.rows[0].cells
    _set_cell(
        c_left,
        f"\nMengetahui\nKepala Sekolah\n\n\n\n{ctx['sekolah'].get('nama_kepala_sekolah') or '....................................'}\nNIP. {ctx['sekolah'].get('nip_kepala_sekolah', '')}",
        align=WD_ALIGN_PARAGRAPH.CENTER,
        size=10,
    )
    _set_cell(
        c_right,
        f"{ctx['tempat_tanggal']}\nGuru Wali\n\n\n\n{ctx['guru'].get('nama') or '....................................'}\nNIP. {ctx['guru'].get('nip', '')}",
        align=WD_ALIGN_PARAGRAPH.CENTER,
        size=10,
    )

    # DOKUMENTASI FOTO BIMBINGAN
    doc.add_page_break()
    h_fk = doc.add_paragraph()
    r_fk = h_fk.add_run("DOKUMENTASI BIMBINGAN DAN PENDAMPINGAN KELOMPOK")
    r_fk.bold = True
    r_fk.font.size = Pt(12)
    _add_photo_grid(doc, ctx["foto_kelompok"], cols=2, width_cm=9.5)

    h_fi = doc.add_paragraph()
    h_fi.paragraph_format.space_before = Pt(14)
    r_fi = h_fi.add_run("DOKUMENTASI BIMBINGAN DAN PENDAMPINGAN INDIVIDU")
    r_fi.bold = True
    r_fi.font.size = Pt(12)
    _add_photo_grid(doc, ctx["foto_individu"], cols=3, width_cm=6.0)

    buf = BytesIO()
    doc.save(buf)
    return buf.getvalue()
