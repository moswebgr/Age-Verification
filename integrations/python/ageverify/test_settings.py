"""Minimal Django settings used by the AgeVerify SDK test suite."""
SECRET_KEY = "test-only"
INSTALLED_APPS = []
DATABASES = {"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}}
USE_TZ = True
