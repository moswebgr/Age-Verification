# Age Verification — Python and Django

A server-side Python SDK and optional Django helpers for integrating platforms with the Age Verification partner API.

## Requirements

- Python 3.10+
- Django 4.2+ for the Django helpers
- A provisioned Age Verification relying-party application
- A running Age Verification API

## Install

From the repository:

```sh
pip install ./integrations/python
```

For Django:

```sh
pip install "./integrations/python[django]"
```

## Configure Django

Add server-side settings (prefer environment variables or your deployment secret manager):

```python
import os

AGEVERIFY = {
    "API_BASE_URL": os.environ["AGEVERIFY_API_BASE_URL"],
    "APP_ID": os.environ["AGEVERIFY_APP_ID"],
    "API_KEY": os.environ["AGEVERIFY_API_KEY"],
}
```

Never expose `API_KEY` in templates, JavaScript, mobile apps, or browser requests.

## Add a start view

```python
from django.shortcuts import render
from ageverify.django import start_verification

def age_check(request):
    if request.method == "GET":
        return render(request, "age_check.html")
    return start_verification(
        request,
        minimum_age=18,
        purpose="community-access",
        jurisdiction="EU",
    )
```

The form that submits to this view must use Django's CSRF token. The helper accepts POST only and redirects to the hosted verification URL. It stores only the opaque session ID in the server-side Django session.

## Protect a view

```python
from django.http import HttpResponse
from ageverify.django import age_required

@age_required
def members_area(request):
    return HttpResponse("Access granted by the server-side age policy.")
```

Add a named `ageverify-start` URL to your URL configuration, pointing to the POST view above. If you use another URL name, pass it as `verification_url` to `@age_required`.

The decorator performs a fresh authenticated API result lookup on each protected request. A browser redirect, cookie value, query parameter, or JavaScript event is never accepted as proof of age. For high-traffic sites, add a carefully designed server-side cache only after defining the required revocation and expiry policy.

## Framework-neutral Python SDK

```python
from ageverify import AgeVerifyClient

with AgeVerifyClient(
    api_base_url="https://YOUR-AGEVERIFY-HOST",
    app_id="YOUR_APP_ID",
    api_key="YOUR_SERVER_SIDE_API_KEY",
) as client:
    session = client.create_session(
        minimum_age=18,
        purpose="forum-access",
        jurisdiction="EU",
    )
    print(session.authorization_url)

    result = client.get_result(session.session_id)
    if result.status == "verified" and result.age_threshold_met:
        print("The required threshold was met.")
```

## API contract

Uses:
- `POST /v1/partner/sessions` to create a hosted session.
- `GET /v1/partner/sessions/{session_id}/result` to retrieve the authoritative server-side result.

The partner API key is sent only from the Python server over HTTPS. See [the API service documentation](../../services/api/README.md).

## Current limitations

The shared API's real EU wallet / mdoc / OpenID4VP proof verifier is not yet implemented. The hosted authorization page currently refuses to approve a session until a trusted verifier is configured. This SDK and Django integration do not perform identity or age proof verification themselves, and do not claim production readiness or regulatory certification.
