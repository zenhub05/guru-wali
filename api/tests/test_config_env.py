from app.config import Settings


def test_settings_reads_env_overrides():
    s = Settings(database_url="postgresql+asyncpg://x/y", app_password="abc")
    assert s.database_url.endswith("/y")
    assert s.app_password == "abc"


def test_settings_normalizes_postgres_url_for_asyncpg():
    assert Settings(database_url="postgres://u:p@h/db").database_url == "postgresql+asyncpg://u:p@h/db"
    assert Settings(database_url="postgresql://u:p@h/db").database_url == "postgresql+asyncpg://u:p@h/db"
