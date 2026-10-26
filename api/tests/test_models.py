import pytest
from sqlalchemy.exc import IntegrityError

from app.enums import JenisBimbingan, Semester, StatusBimbingan
from app.models import Siswa


async def test_siswa_nis_unique(session):
    session.add(Siswa(nis="1234", nama="A", kelas="XI RPL 1"))
    await session.commit()
    session.add(Siswa(nis="1234", nama="B", kelas="XI RPL 1"))
    with pytest.raises(IntegrityError):
        await session.commit()


def test_enum_values_match_excel():
    assert [e.value for e in JenisBimbingan] == [
        "Pendampingan Akademik",
        "Pengembangan Kompetensi",
        "Pengembangan Keterampilan",
        "Pembentukan Karakter",
    ]
    assert [e.value for e in StatusBimbingan] == [
        "Baik",
        "Perlu Perhatian",
        "Butuh Bantuan",
    ]
    assert [e.value for e in Semester] == ["Ganjil", "Genap"]
