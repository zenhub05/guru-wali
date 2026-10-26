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
