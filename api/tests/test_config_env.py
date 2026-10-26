from app.config import Settings


def test_settings_reads_env_overrides():
    s = Settings(database_url="postgresql+asyncpg://x/y", app_password="abc")
    assert s.database_url.endswith("/y")
    assert s.app_password == "abc"
