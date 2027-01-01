import pytest
from django.http import HttpRequest, HttpResponse

from ageverify.django import SESSION_KEY, age_required


@pytest.mark.django_db
def test_age_required_redirects_when_no_session(settings):
    settings.AGEVERIFY = {}
    request = HttpRequest()
    request.session = {}

    protected = age_required(lambda _request: HttpResponse("private"), verification_url="/verify/")
    response = protected(request)

    assert response.status_code == 302
