from datetime import datetime, timezone

import httpx
import pytest
import respx

from ageverify import AgeVerifyClient, AgeVerifyError


BASE = "https://ageverify.example"


@respx.mock
def test_create_session():
    route = respx.post(f"{BASE}/v1/partner/sessions").mock(
        return_value=httpx.Response(201, json={
            "session_id": "a" * 48,
            "authorization_url": "https://ageverify.example/authorize/session",
            "expires_at": "2027-01-01T12:00:00Z",
        })
    )
    with AgeVerifyClient(api_base_url=BASE, app_id="app", api_key="secret") as client:
        session = client.create_session()
    assert route.called
    assert session.session_id == "a" * 48
    assert session.expires_at == datetime(2027, 1, 1, 12, 0, tzinfo=timezone.utc)


@respx.mock
def test_pending_result_is_not_success():
    respx.get(f"{BASE}/v1/partner/sessions/{'b' * 48}/result").mock(
        return_value=httpx.Response(409, json={"status": "pending"})
    )
    with AgeVerifyClient(api_base_url=BASE, app_id="app", api_key="secret") as client:
        result = client.get_result("b" * 48)
    assert result.status == "pending"
    assert result.age_threshold_met is None


@respx.mock
def test_api_authentication_error_is_reported():
    respx.post(f"{BASE}/v1/partner/sessions").mock(
        return_value=httpx.Response(401, json={"error": "invalid_credentials"})
    )
    with AgeVerifyClient(api_base_url=BASE, app_id="app", api_key="secret") as client:
        with pytest.raises(AgeVerifyError) as exc:
            client.create_session()
    assert exc.value.status_code == 401
    assert exc.value.code == "invalid_credentials"


def test_rejects_non_https_remote_url():
    with pytest.raises(ValueError):
        AgeVerifyClient(api_base_url="http://ageverify.example", app_id="app", api_key="secret")
