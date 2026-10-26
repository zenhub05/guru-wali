import re

from pydantic import BaseModel, ConfigDict, field_validator

from app.enums import SEMESTER_VALUES

TAHUN_AJARAN_RE = re.compile(r"^\d{4}/\d{4}$")


def _check_tahun_ajaran(value: str) -> str:
    if not TAHUN_AJARAN_RE.match(value):
        raise ValueError("tahun_ajaran harus berformat YYYY/YYYY")
    return value


class SekolahIn(BaseModel):
    model_config = ConfigDict(extra="ignore")

    nama_sekolah: str = ""
    npsn: str = ""
    alamat: str = ""
    kode_pos: str = ""
    desa: str = ""
    kecamatan: str = ""
    kabupaten: str = ""
    provinsi: str = ""
    email: str = ""
    nama_kepala_sekolah: str = ""
    nip_kepala_sekolah: str = ""


class SekolahOut(SekolahIn):
    id: int


class GuruIn(BaseModel):
    model_config = ConfigDict(extra="ignore")

    nama: str = ""
    nip: str = ""
    email: str = ""
    hp: str = ""
    jabatan: str = "Guru Wali"
    unit_kerja: str = ""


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


def _not_blank(value: str, field: str) -> str:
    value = " ".join(value.split())
    if not value:
        raise ValueError(f"{field} wajib diisi")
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


class SiswaList(BaseModel):
    items: list[SiswaOut]
    total: int
