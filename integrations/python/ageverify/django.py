"""Optional Django helpers for Age Verification."""

from __future__ import annotations

from functools import wraps
from typing import Callable

from django.conf import settings
from django.http import HttpRequest, HttpResponse, HttpResponseRedirect
from django.shortcuts import resolve_url

from .client import AgeVerifyClient, AgeVerifyError

SESSION_KEY = "ageverify_session_id"


def get_client() -> AgeVerifyClient:
    """Build a client from Django settings; secrets remain server-side."""
    config = getattr(settings, "AGEVERIFY", {})
    return AgeVerifyClient(
        api_base_url=config.get("API_BASE_URL", ""),
        app_id=config.get("APP_ID", ""),
        api_key=config.get("API_KEY", ""),
        timeout=float(config.get("TIMEOUT", 10)),
    )


def start_verification(
    request: HttpRequest,
    *,
    minimum_age: int = 18,
    purpose: str = "django-platform-access",
    jurisdiction: str | None = "EU",
    next_url: str | None = None,
) -> HttpResponse:
    """Create a session and redirect the user to the hosted verification page.

    Call from a POST-only Django view protected by Django CSRF middleware.
    """
    if request.method != "POST":
        from django.http import HttpResponseNotAllowed
        return HttpResponseNotAllowed(["POST"])

    try:
        with get_client() as client:
            session = client.create_session(
                minimum_age=minimum_age,
                purpose=purpose,
                jurisdiction=jurisdiction,
            )
    except AgeVerifyError:
        return HttpResponse("Age verification is temporarily unavailable.", status=503)

    request.session[SESSION_KEY] = session.session_id
    if next_url:
        request.session["ageverify_next_url"] = next_url
    return HttpResponseRedirect(session.authorization_url)


def age_required(
    view_func: Callable,
    *,
    minimum_age: int | None = None,
    verification_url: str = "ageverify-start",
) -> Callable:
    """Protect a Django view using a fresh server-to-server result lookup.

    The browser session only stores an opaque session ID. It never stores or
    supplies the verified decision; every protected request checks the API.
    """
    @wraps(view_func)
    def wrapped(request: HttpRequest, *args, **kwargs):
        session_id = request.session.get(SESSION_KEY)
        if not session_id:
            return HttpResponseRedirect(resolve_url(verification_url))

        try:
            with get_client() as client:
                result = client.get_result(session_id)
        except AgeVerifyError:
            return HttpResponse("Age verification status is temporarily unavailable.", status=503)

        if result.status != "verified" or result.age_threshold_met is not True:
            return HttpResponseRedirect(resolve_url(verification_url))
        if minimum_age is not None and result.minimum_age is not None and result.minimum_age < minimum_age:
            return HttpResponse("The required age threshold was not met.", status=403)
        return view_func(request, *args, **kwargs)

    return wrapped
