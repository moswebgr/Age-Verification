"""Server-side client for the Age Verification partner API."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any
from urllib.parse import quote

import httpx


class AgeVerifyError(Exception):
    """Raised when the Age Verification API request fails."""

    def __init__(self, message: str, *, status_code: int | None = None, code: str | None = None):
        super().__init__(message)
        self.status_code = status_code
        self.code = code


@dataclass(frozen=True)
class VerificationSession:
    session_id: str
    authorization_url: str
    expires_at: datetime


@dataclass(frozen=True)
class VerificationResult:
    status: str
    minimum_age: int | None = None
    age_threshold_met: bool | None = None


class AgeVerifyClient:
    """Authenticated relying-party client. Instantiate only on a trusted server."""

    def __init__(
        self,
        *,
        api_base_url: str,
        app_id: str,
        api_key: str,
        timeout: float = 10.0,
        transport: httpx.BaseTransport | None = None,
    ) -> None:
        if not api_base_url.startswith("https://") and not api_base_url.startswith("http://localhost"):
            raise ValueError("api_base_url must use HTTPS (HTTP is allowed only for localhost)")
        if not app_id or not api_key:
            raise ValueError("app_id and api_key are required")
        self.api_base_url = api_base_url.rstrip("/")
        self.app_id = app_id
        self._api_key = api_key
        self._client = httpx.Client(
            base_url=self.api_base_url,
            timeout=timeout,
            transport=transport,
            headers={
                "X-AgeVerify-App": self.app_id,
                "Authorization": f"Bearer {self._api_key}",
                "Accept": "application/json",
            },
        )

    def close(self) -> None:
        self._client.close()

    def __enter__(self) -> "AgeVerifyClient":
        return self

    def __exit__(self, *_: object) -> None:
        self.close()

    def create_session(
        self,
        *,
        minimum_age: int = 18,
        purpose: str = "platform-access",
        jurisdiction: str | None = "EU",
    ) -> VerificationSession:
        if not 1 <= minimum_age <= 120:
            raise ValueError("minimum_age must be between 1 and 120")
        payload: dict[str, Any] = {"minimum_age": minimum_age, "purpose": purpose}
        if jurisdiction is not None:
            payload["jurisdiction"] = jurisdiction
        data = self._request("POST", "/v1/partner/sessions", json=payload)
        try:
            return VerificationSession(
                session_id=str(data["session_id"]),
                authorization_url=str(data["authorization_url"]),
                expires_at=datetime.fromisoformat(str(data["expires_at"]).replace("Z", "+00:00")),
            )
        except (KeyError, TypeError, ValueError) as exc:
            raise AgeVerifyError("The API returned an invalid session response") from exc

    def get_result(self, session_id: str) -> VerificationResult:
        if not session_id or len(session_id) > 128:
            raise ValueError("Invalid session_id")
        data = self._request("GET", f"/v1/partner/sessions/{quote(session_id, safe='')}/result",
                             allow_pending=True)
        return VerificationResult(
            status=str(data.get("status", "unknown")),
            minimum_age=data.get("minimum_age"),
            age_threshold_met=data.get("age_threshold_met"),
        )

    def _request(self, method: str, path: str, *, json: dict | None = None,
                 allow_pending: bool = False) -> dict[str, Any]:
        try:
            response = self._client.request(method, path, json=json)
        except httpx.HTTPError as exc:
            raise AgeVerifyError("Could not reach the Age Verification API") from exc

        try:
            data = response.json()
        except ValueError:
            data = {}

        if allow_pending and response.status_code == 409:
            return data if isinstance(data, dict) else {"status": "pending"}
        if not response.is_success:
            code = data.get("error") if isinstance(data, dict) else None
            raise AgeVerifyError(
                f"Age Verification API returned HTTP {response.status_code}",
                status_code=response.status_code,
                code=code,
            )
        if not isinstance(data, dict):
            raise AgeVerifyError("The API returned an invalid JSON response")
        return data
