from datetime import date as _date, time as _time
import re

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from app.enums import JENIS_VALUES, SEMESTER_VALUES, STATUS_VALUES

TAHUN_AJARAN_RE = re.compile(r"^\d{4}/\d{4}$")


def _check_tahun_ajaran(value: str) -> str:
    if not TAHUN_AJARAN_RE.match(value):
        raise ValueError("tahun_ajaran harus berformat YYYY/YYYY")
    return value


class SekolahIn(BaseModel):
    model_config = ConfigDict(extra="ignore")

    nama_sekolah: str = Field(default="", max_length=200)
    npsn: str = Field(default="", max_length=30)
    alamat: str = Field(default="", max_length=300)
    kode_pos: str = Field(default="", max_length=10)
    desa: str = Field(default="", max_length=100)
    kecamatan: str = Field(default="", max_length=100)
    kabupaten: str = Field(default="", max_length=100)
    provinsi: str = Field(default="", max_length=100)
    email: str = Field(default="", max_length=120)
    nama_kepala_sekolah: str = Field(default="", max_length=200)
    nip_kepala_sekolah: str = Field(default="", max_length=40)


class SekolahOut(SekolahIn):
    id: int


class GuruIn(BaseModel):
    model_config = ConfigDict(extra="ignore")

    nama: str = Field(default="", max_length=200)
    nip: str = Field(default="", max_length=40)
    email: str = Field(default="", max_length=120)
    hp: str = Field(default="", max_length=40)
    jabatan: str = Field(default="Guru Wali", max_length=100)
    unit_kerja: str = Field(default="", max_length=200)


class GuruOut(GuruIn):
    id: int


class PeriodeIn(BaseModel):
    tahun_ajaran: str
    semester: str

    @field_validator("tahun_ajaran")
    @classmethod
    def _validate_tahun(cls, v: str) -> str:
        return _check_tahun_ajaran(v)

    @field_validator("semester")
    @classmethod
    def _validate_semester(cls, v: str) -> str:
        if v not in SEMESTER_VALUES:
            raise ValueError("semester harus Ganjil atau Genap")
        return v


class PeriodeOut(BaseModel):
    tahun_ajaran: str
    semester: str


_SISWA_LIMITS = {"nis": 30, "nama": 200, "kelas": 50}


def _not_blank(value: str, field: str) -> str:
    value = " ".join(value.split())
    if not value:
        raise ValueError(f"{field} wajib diisi")
    limit = _SISWA_LIMITS.get(field)
    if limit and len(value) > limit:
        raise ValueError(f"{field} maksimal {limit} karakter")
    return value


# --- siswa ---


class SiswaIn(BaseModel):
    nis: str
    nama: str
    kelas: str

    @field_validator("nis", "nama", "kelas")
    @classmethod
    def _strip(cls, v: str, info) -> str:
        return _not_blank(v, info.field_name)


class SiswaPatch(BaseModel):
    nis: str | None = None
    nama: str | None = None
    kelas: str | None = None
    aktif: bool | None = None

    @field_validator("nis", "nama", "kelas")
    @classmethod
    def _strip(cls, v: str | None, info) -> str | None:
        return None if v is None else _not_blank(v, info.field_name)


class SiswaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    nis: str
    nama: str
    kelas: str
    aktif: bool
    jumlah_bimbingan: int = 0
    status_terakhir: str | None = None
    tanggal_terakhir: _date | None = None


class SiswaList(BaseModel):
    items: list[SiswaOut]
    total: int


# --- bimbingan ---


def _check_in(value: str, allowed: list[str], field: str) -> str:
    if value not in allowed:
        raise ValueError(f"{field} harus salah satu dari: {', '.join(allowed)}")
    return value


class BimbinganIn(BaseModel):
    siswa_id: int
    tanggal: _date
    jenis: str
    catatan: str
    tindak_lanjut: str
    status: str
    tahun_ajaran: str | None = None
    semester: str | None = None

    @field_validator("catatan", "tindak_lanjut")
    @classmethod
    def _text(cls, v: str, info) -> str:
        if not v.strip():
            raise ValueError(f"{info.field_name} wajib diisi")
        return v.strip()

    @field_validator("jenis")
    @classmethod
    def _jenis(cls, v: str) -> str:
        return _check_in(v, JENIS_VALUES, "jenis")

    @field_validator("status")
    @classmethod
    def _status(cls, v: str) -> str:
        return _check_in(v, STATUS_VALUES, "status")

    @field_validator("tahun_ajaran")
    @classmethod
    def _tahun(cls, v: str | None) -> str | None:
        return None if v is None else _check_tahun_ajaran(v)

    @field_validator("semester")
    @classmethod
    def _semester(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, SEMESTER_VALUES, "semester")


class BimbinganPatch(BaseModel):
    siswa_id: int | None = None
    tanggal: _date | None = None
    jenis: str | None = None
    catatan: str | None = None
    tindak_lanjut: str | None = None
    status: str | None = None
    tahun_ajaran: str | None = None
    semester: str | None = None

    @field_validator("catatan", "tindak_lanjut")
    @classmethod
    def _text(cls, v: str | None, info) -> str | None:
        if v is None:
            return None
        if not v.strip():
            raise ValueError(f"{info.field_name} wajib diisi")
        return v.strip()

    @field_validator("jenis")
    @classmethod
    def _jenis(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, JENIS_VALUES, "jenis")

    @field_validator("status")
    @classmethod
    def _status(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, STATUS_VALUES, "status")

    @field_validator("tahun_ajaran")
    @classmethod
    def _tahun(cls, v: str | None) -> str | None:
        return None if v is None else _check_tahun_ajaran(v)

    @field_validator("semester")
    @classmethod
    def _semester(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, SEMESTER_VALUES, "semester")


class BimbinganOut(BaseModel):
    id: int
    siswa_id: int
    nama_siswa: str
    kelas: str
    tanggal: _date
    tahun_ajaran: str
    semester: str
    jenis: str
    catatan: str
    tindak_lanjut: str
    status: str


class BimbinganList(BaseModel):
    items: list[BimbinganOut]
    total: int


# --- jurnal ---


class _JurnalFields(BaseModel):
    @field_validator("topik", "tindak_lanjut", check_fields=False)
    @classmethod
    def _text(cls, v: str | None, info) -> str | None:
        if v is None:
            return None
        if not v.strip():
            raise ValueError(f"{info.field_name} wajib diisi")
        return v.strip()

    @field_validator("kelompok", check_fields=False)
    @classmethod
    def _kelompok(cls, v: str | None) -> str | None:
        if v is None:
            return None
        v = " ".join(v.split())
        if len(v) > 100:
            raise ValueError("kelompok maksimal 100 karakter")
        return v or None

    @field_validator("fokus", check_fields=False)
    @classmethod
    def _fokus(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, JENIS_VALUES, "fokus")

    @field_validator("tahun_ajaran", check_fields=False)
    @classmethod
    def _tahun(cls, v: str | None) -> str | None:
        return None if v is None else _check_tahun_ajaran(v)

    @field_validator("semester", check_fields=False)
    @classmethod
    def _semester(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, SEMESTER_VALUES, "semester")


class JurnalIn(_JurnalFields):
    tanggal: _date
    waktu: _time
    siswa_id: int | None = None
    kelompok: str | None = None
    fokus: str
    topik: str
    tindak_lanjut: str
    durasi_menit: int = Field(ge=1, le=600)
    tahun_ajaran: str | None = None
    semester: str | None = None

    @model_validator(mode="after")
    def _subjek(self):
        if self.siswa_id is None and not self.kelompok:
            raise ValueError("Pilih siswa atau isi kelompok")
        return self


class JurnalPatch(_JurnalFields):
    tanggal: _date | None = None
    waktu: _time | None = None
    siswa_id: int | None = None
    kelompok: str | None = None
    fokus: str | None = None
    topik: str | None = None
    tindak_lanjut: str | None = None
    durasi_menit: int | None = Field(default=None, ge=1, le=600)
    tahun_ajaran: str | None = None
    semester: str | None = None


class JurnalOut(BaseModel):
    id: int
    tanggal: _date
    waktu: _time
    tahun_ajaran: str
    semester: str
    siswa_id: int | None
    nama_siswa: str | None
    kelompok: str | None
    fokus: str
    topik: str
    tindak_lanjut: str
    durasi_menit: int


class JurnalList(BaseModel):
    items: list[JurnalOut]
    total: int


# --- bank catatan ---


class BankCatatanIn(BaseModel):
    kategori: str
    topik: str
    tindak_lanjut: str

    @field_validator("kategori")
    @classmethod
    def _kategori(cls, v: str) -> str:
        return _check_in(v, JENIS_VALUES, "kategori")

    @field_validator("topik", "tindak_lanjut")
    @classmethod
    def _text(cls, v: str, info) -> str:
        if not v.strip():
            raise ValueError(f"{info.field_name} wajib diisi")
        return v.strip()


class BankCatatanPatch(BaseModel):
    kategori: str | None = None
    topik: str | None = None
    tindak_lanjut: str | None = None
    urutan: int | None = Field(default=None, ge=1)

    @field_validator("kategori")
    @classmethod
    def _kategori(cls, v: str | None) -> str | None:
        return None if v is None else _check_in(v, JENIS_VALUES, "kategori")

    @field_validator("topik", "tindak_lanjut")
    @classmethod
    def _text(cls, v: str | None, info) -> str | None:
        if v is None:
            return None
        if not v.strip():
            raise ValueError(f"{info.field_name} wajib diisi")
        return v.strip()


class BankCatatanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    kategori: str
    topik: str
    tindak_lanjut: str
    urutan: int


# --- foto bimbingan ---


class FotoOut(BaseModel):
    id: int
    kategori: str
    siswa_id: int | None
    nama_siswa: str | None
    tahun_ajaran: str
    semester: str
    keterangan: str
    url: str
