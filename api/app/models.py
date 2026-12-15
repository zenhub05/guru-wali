from datetime import date, datetime, time

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    Time,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base
from app.enums import JENIS_VALUES, KATEGORI_FOTO_VALUES, SEMESTER_VALUES, STATUS_VALUES


def _in_list(column: str, values: list[str]) -> str:
    joined = ", ".join(f"'{v}'" for v in values)
    return f"{column} IN ({joined})"


class Sekolah(Base):
    __tablename__ = "sekolah"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama_sekolah: Mapped[str] = mapped_column(String(200), default="")
    npsn: Mapped[str] = mapped_column(String(30), default="")
    alamat: Mapped[str] = mapped_column(String(300), default="")
    kode_pos: Mapped[str] = mapped_column(String(10), default="")
    desa: Mapped[str] = mapped_column(String(100), default="")
    kecamatan: Mapped[str] = mapped_column(String(100), default="")
    kabupaten: Mapped[str] = mapped_column(String(100), default="")
    provinsi: Mapped[str] = mapped_column(String(100), default="")
    email: Mapped[str] = mapped_column(String(120), default="")
    nama_kepala_sekolah: Mapped[str] = mapped_column(String(200), default="")
    nip_kepala_sekolah: Mapped[str] = mapped_column(String(40), default="")


class Guru(Base):
    __tablename__ = "guru"

    id: Mapped[int] = mapped_column(primary_key=True)
    nama: Mapped[str] = mapped_column(String(200), default="")
    nip: Mapped[str] = mapped_column(String(40), default="")
    email: Mapped[str] = mapped_column(String(120), default="")
    hp: Mapped[str] = mapped_column(String(40), default="")
    jabatan: Mapped[str] = mapped_column(String(100), default="Guru Wali")
    unit_kerja: Mapped[str] = mapped_column(String(200), default="")


class PeriodeAktif(Base):
    __tablename__ = "periode_aktif"

    id: Mapped[int] = mapped_column(primary_key=True)
    tahun_ajaran: Mapped[str] = mapped_column(String(9))
    semester: Mapped[str] = mapped_column(String(10))

    __table_args__ = (
        CheckConstraint(_in_list("semester", SEMESTER_VALUES), name="ck_periode_semester"),
    )


class Siswa(Base):
    __tablename__ = "siswa"

    id: Mapped[int] = mapped_column(primary_key=True)
    nis: Mapped[str] = mapped_column(String(30), unique=True, index=True)
    nama: Mapped[str] = mapped_column(String(200), index=True)
    kelas: Mapped[str] = mapped_column(String(50), index=True)
    aktif: Mapped[bool] = mapped_column(Boolean, default=True, server_default="true")
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    bimbingan: Mapped[list["Bimbingan"]] = relationship(back_populates="siswa")
    jurnal: Mapped[list["Jurnal"]] = relationship(back_populates="siswa")
    foto: Mapped[list["FotoBimbingan"]] = relationship(back_populates="siswa")


class Bimbingan(Base):
    __tablename__ = "bimbingan"

    id: Mapped[int] = mapped_column(primary_key=True)
    siswa_id: Mapped[int] = mapped_column(
        ForeignKey("siswa.id", ondelete="CASCADE"), index=True
    )
    tanggal: Mapped[date] = mapped_column(Date, index=True)
    tahun_ajaran: Mapped[str] = mapped_column(String(9))
    semester: Mapped[str] = mapped_column(String(10))
    jenis: Mapped[str] = mapped_column(String(40))
    catatan: Mapped[str] = mapped_column(Text)
    tindak_lanjut: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(20))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )

    siswa: Mapped[Siswa] = relationship(back_populates="bimbingan")

    __table_args__ = (
        CheckConstraint(_in_list("jenis", JENIS_VALUES), name="ck_bimbingan_jenis"),
        CheckConstraint(_in_list("status", STATUS_VALUES), name="ck_bimbingan_status"),
        CheckConstraint(_in_list("semester", SEMESTER_VALUES), name="ck_bimbingan_semester"),
        Index("ix_bimbingan_periode", "tahun_ajaran", "semester"),
        Index("ix_bimbingan_siswa_tanggal", "siswa_id", "tanggal"),
    )


class Jurnal(Base):
    __tablename__ = "jurnal"

    id: Mapped[int] = mapped_column(primary_key=True)
    tanggal: Mapped[date] = mapped_column(Date, index=True)
    waktu: Mapped[time] = mapped_column(Time)
    tahun_ajaran: Mapped[str] = mapped_column(String(9))
    semester: Mapped[str] = mapped_column(String(10))
    siswa_id: Mapped[int | None] = mapped_column(
        ForeignKey("siswa.id", ondelete="SET NULL"), nullable=True, index=True
    )
    kelompok: Mapped[str | None] = mapped_column(String(100), nullable=True)
    fokus: Mapped[str] = mapped_column(String(40))
    topik: Mapped[str] = mapped_column(Text)
    tindak_lanjut: Mapped[str] = mapped_column(Text)
    durasi_menit: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    siswa: Mapped[Siswa | None] = relationship(back_populates="jurnal")

    __table_args__ = (
        CheckConstraint(_in_list("fokus", JENIS_VALUES), name="ck_jurnal_fokus"),
        CheckConstraint(_in_list("semester", SEMESTER_VALUES), name="ck_jurnal_semester"),
        CheckConstraint("durasi_menit >= 1", name="ck_jurnal_durasi_min"),
        CheckConstraint(
            "siswa_id IS NOT NULL OR kelompok IS NOT NULL", name="ck_jurnal_subjek"
        ),
        Index("ix_jurnal_periode", "tahun_ajaran", "semester"),
    )


class BankCatatan(Base):
    __tablename__ = "bank_catatan"

    id: Mapped[int] = mapped_column(primary_key=True)
    kategori: Mapped[str] = mapped_column(String(40), index=True)
    topik: Mapped[str] = mapped_column(Text)
    tindak_lanjut: Mapped[str] = mapped_column(Text)
    urutan: Mapped[int] = mapped_column(Integer, default=0)

    __table_args__ = (
        CheckConstraint(_in_list("kategori", JENIS_VALUES), name="ck_bank_kategori"),
    )


class FotoBimbingan(Base):
    __tablename__ = "foto_bimbingan"

    id: Mapped[int] = mapped_column(primary_key=True)
    kategori: Mapped[str] = mapped_column(String(20), index=True)
    siswa_id: Mapped[int | None] = mapped_column(
        ForeignKey("siswa.id", ondelete="SET NULL"), nullable=True, index=True
    )
    tahun_ajaran: Mapped[str] = mapped_column(String(9))
    semester: Mapped[str] = mapped_column(String(10))
    keterangan: Mapped[str] = mapped_column(String(300), default="")
    file_path: Mapped[str] = mapped_column(String(300))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    siswa: Mapped[Siswa | None] = relationship(back_populates="foto")

    __table_args__ = (
        CheckConstraint(_in_list("kategori", KATEGORI_FOTO_VALUES), name="ck_foto_kategori"),
        CheckConstraint(_in_list("semester", SEMESTER_VALUES), name="ck_foto_semester"),
        Index("ix_foto_periode", "tahun_ajaran", "semester"),
    )
