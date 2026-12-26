"""COMMUNITY tab status probe (/api/community/status).

The shell must never claim the Sharkord server is there when nothing
answers: reachable=False is the honest state the COMMUNITY tab renders.
These tests pin that contract without needing a real Sharkord.
"""
import pytest
from fastapi.testclient import TestClient

from lse_terminal.engine import server as srv
from lse_terminal.engine.server import create_app


@pytest.fixture()
def client(tmp_path, monkeypatch):
    monkeypatch.setenv("LSE_TERMINAL_CONFIG_DIR", str(tmp_path))
    monkeypatch.delenv("LSE_API_KEY", raising=False)
    monkeypatch.delenv("SHARKORD_URL", raising=False)
    monkeypatch.delenv("SHARKORD_PROBE_URL", raising=False)
    return TestClient(create_app(), base_url="http://127.0.0.1")


def test_community_status_default_url_unreachable(client, monkeypatch):
    # Nothing listens on 127.0.0.1:4991 in the test env (closed port 9 is
    # unreachable too, but keep the real default path): refused = honest.
    monkeypatch.setenv("SHARKORD_URL", "http://127.0.0.1:9")
    body = client.get("/api/community/status").json()
    assert body["url"] == "http://127.0.0.1:9"
    assert body["reachable"] is False
    assert body["status"] is None
    assert body["error"]


def test_community_status_reachable_when_server_answers(client, monkeypatch):
    monkeypatch.setenv("SHARKORD_URL", "http://127.0.0.1:4991")
    monkeypatch.setenv("SHARKORD_PROBE_URL", "http://sharkord:4991")

    class FakeResp:
        status = 200

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    seen = {}

    def fake_urlopen(req, timeout=None):
        seen["url"] = req.full_url
        seen["timeout"] = timeout
        return FakeResp()

    monkeypatch.setattr(srv.urllib.request, "urlopen", fake_urlopen)
    body = client.get("/api/community/status").json()
    # Browser URL is reported untouched; the probe used the internal URL.
    assert body["url"] == "http://127.0.0.1:4991"
    assert body["reachable"] is True
    assert body["status"] == 200
    assert seen["url"] == "http://sharkord:4991/"


def test_community_status_invalid_url(client, monkeypatch):
    monkeypatch.setenv("SHARKORD_URL", "ftp://example.invalid")
    body = client.get("/api/community/status").json()
    assert body["reachable"] is False
    assert body["error"]


def test_community_status_strips_trailing_slash(client, monkeypatch):
    monkeypatch.setenv("SHARKORD_URL", "http://127.0.0.1:9/")
    body = client.get("/api/community/status").json()
    assert body["url"] == "http://127.0.0.1:9"
