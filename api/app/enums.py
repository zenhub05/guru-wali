from enum import Enum


class JenisBimbingan(str, Enum):
    AKADEMIK = "Pendampingan Akademik"
    KOMPETENSI = "Pengembangan Kompetensi"
    KETERAMPILAN = "Pengembangan Keterampilan"
    KARAKTER = "Pembentukan Karakter"


class StatusBimbingan(str, Enum):
    BAIK = "Baik"
    PERLU_PERHATIAN = "Perlu Perhatian"
    BUTUH_BANTUAN = "Butuh Bantuan"


class Semester(str, Enum):
    GANJIL = "Ganjil"
    GENAP = "Genap"


class KategoriFoto(str, Enum):
    KELOMPOK = "Kelompok"
    INDIVIDU = "Individu"


JENIS_VALUES = [e.value for e in JenisBimbingan]
STATUS_VALUES = [e.value for e in StatusBimbingan]
SEMESTER_VALUES = [e.value for e in Semester]
KATEGORI_FOTO_VALUES = [e.value for e in KategoriFoto]
