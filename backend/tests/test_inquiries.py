"""Tests for POST /api/inquiries (Community & Volunteer form emails)."""

from __future__ import annotations

from unittest import TestCase
from unittest.mock import patch

from fastapi import FastAPI
from fastapi.testclient import TestClient
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware

from app.api.routes import inquiries as inquiries_routes
from app.core.slowapi_limiter import limiter
from app.services.email import EmailSendError, send_inquiry_email


class InquiriesRouteTests(TestCase):
    def setUp(self):
        self.app = FastAPI()
        self.app.state.limiter = limiter
        self.app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
        self.app.add_middleware(SlowAPIMiddleware)
        self.app.include_router(inquiries_routes.router, prefix="/api")
        self._reset_rate_limiter()

    def tearDown(self):
        self._reset_rate_limiter()

    def _reset_rate_limiter(self):
        storage = getattr(limiter, "_storage", None)
        if storage is not None and hasattr(storage, "storage"):
            storage.storage.clear()

    def test_community_inquiry_sends_email_with_reply_to(self):
        with patch("app.api.routes.inquiries.send_inquiry_email", return_value=True) as mock_send:
            with TestClient(self.app) as client:
                response = client.post(
                    "/api/inquiries",
                    json={
                        "form_type": "community",
                        "full_name": "Sara Khan",
                        "email": "sara@example.com",
                        "city": "Karachi",
                        "join_as": "Community Member",
                        "website": "",
                    },
                )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["message"], "Thank you, we received your request.")
        mock_send.assert_called_once()
        kwargs = mock_send.call_args.kwargs
        self.assertEqual(kwargs["subject"], "Community join request — Sara Khan")
        self.assertEqual(kwargs["reply_to"], "sara@example.com")

    def test_volunteer_inquiry_sends_email(self):
        with patch("app.api.routes.inquiries.send_inquiry_email", return_value=True) as mock_send:
            with TestClient(self.app) as client:
                response = client.post(
                    "/api/inquiries",
                    json={
                        "form_type": "volunteer",
                        "full_name": "Ali Raza",
                        "email": "ali@example.com",
                        "whatsapp": "+92 300 1234567",
                        "city": "Lahore",
                        "preferred_role": "Community Support",
                        "skills": "Customer support and coordination",
                        "why_join": "I want to help people in my neighbourhood.",
                        "website": "",
                    },
                )
        self.assertEqual(response.status_code, 200)
        mock_send.assert_called_once()
        kwargs = mock_send.call_args.kwargs
        self.assertEqual(kwargs["subject"], "Volunteer application — Ali Raza")
        self.assertEqual(kwargs["reply_to"], "ali@example.com")

    def test_honeypot_silently_drops_without_sending(self):
        with patch("app.api.routes.inquiries.send_inquiry_email") as mock_send:
            with TestClient(self.app) as client:
                response = client.post(
                    "/api/inquiries",
                    json={
                        "form_type": "community",
                        "full_name": "Spam Bot",
                        "email": "bot@example.com",
                        "city": "Nowhere",
                        "join_as": "Community Member",
                        "website": "https://spam.example",
                    },
                )
        self.assertEqual(response.status_code, 200)
        mock_send.assert_not_called()

    def test_invalid_join_as_and_volunteer_fields_rejected(self):
        with TestClient(self.app) as client:
            bad_community = client.post(
                "/api/inquiries",
                json={
                    "form_type": "community",
                    "full_name": "Test User",
                    "email": "test@example.com",
                    "city": "Karachi",
                    "join_as": "Invalid Option",
                },
            )
            bad_volunteer = client.post(
                "/api/inquiries",
                json={
                    "form_type": "volunteer",
                    "full_name": "Test User",
                    "email": "test@example.com",
                    "city": "Karachi",
                    "whatsapp": "abc",
                    "preferred_role": "Community Support",
                    "skills": "Help",
                    "why_join": "Care",
                },
            )
            too_long = client.post(
                "/api/inquiries",
                json={
                    "form_type": "community",
                    "full_name": "A" * 121,
                    "email": "test@example.com",
                    "city": "Karachi",
                    "join_as": "Community Member",
                },
            )
        self.assertEqual(bad_community.status_code, 422)
        self.assertEqual(bad_volunteer.status_code, 422)
        self.assertEqual(too_long.status_code, 422)

    def test_email_failure_returns_503_with_fallback_contact(self):
        with patch(
            "app.api.routes.inquiries.send_inquiry_email",
            side_effect=EmailSendError("SMTP down"),
        ):
            with TestClient(self.app) as client:
                response = client.post(
                    "/api/inquiries",
                    json={
                        "form_type": "community",
                        "full_name": "Sara Khan",
                        "email": "sara@example.com",
                        "city": "Karachi",
                        "join_as": "Community Member",
                    },
                )
        self.assertEqual(response.status_code, 503)
        self.assertIn("info@happyexchange.net", response.json()["detail"])

    def test_transport_returning_false_returns_503(self):
        with patch("app.api.routes.inquiries.send_inquiry_email", return_value=False):
            with TestClient(self.app) as client:
                response = client.post(
                    "/api/inquiries",
                    json={
                        "form_type": "community",
                        "full_name": "Sara Khan",
                        "email": "sara@example.com",
                        "city": "Karachi",
                        "join_as": "Community Member",
                    },
                )
        self.assertEqual(response.status_code, 503)

    def test_rate_limiting_blocks_after_five_per_minute(self):
        with patch("app.api.routes.inquiries.send_inquiry_email", return_value=True):
            with TestClient(self.app) as client:
                payload = {
                    "form_type": "community",
                    "full_name": "Rate Tester",
                    "email": "rate@example.com",
                    "city": "Islamabad",
                    "join_as": "Community Member",
                }
                statuses = [client.post("/api/inquiries", json=payload).status_code for _ in range(6)]
        self.assertEqual(statuses[:5], [200] * 5)
        self.assertEqual(statuses[5], 429)

    def test_send_inquiry_email_escapes_html_and_uses_env_recipient(self):
        captured = {}

        def fake_deliver(to_email, subject, html_body, plain_text, *, reply_to=None):
            captured["to"] = to_email
            captured["subject"] = subject
            captured["html"] = html_body
            captured["text"] = plain_text
            captured["reply_to"] = reply_to
            return True

        with (
            patch("app.services.email.settings.INQUIRY_EMAIL_TO", "info@happyexchange.net"),
            patch("app.services.email._deliver_email", side_effect=fake_deliver),
        ):
            ok = send_inquiry_email(
                subject="Community join request — <script>alert(1)</script>\r\nBcc:evil@x.com",
                heading="New Community Join Request",
                fields=[("Full name", "<script>alert(1)</script>")],
                reply_to="applicant@example.com",
            )
        self.assertTrue(ok)
        self.assertEqual(captured["to"], "info@happyexchange.net")
        self.assertEqual(captured["reply_to"], "applicant@example.com")
        self.assertNotIn("\r", captured["subject"])
        self.assertNotIn("\n", captured["subject"])
        self.assertNotIn("<script>", captured["html"])
        self.assertIn("&lt;script&gt;", captured["html"])

    def test_send_inquiry_email_rejects_missing_recipient(self):
        with patch("app.services.email.settings.INQUIRY_EMAIL_TO", ""):
            with self.assertRaises(EmailSendError):
                send_inquiry_email(
                    subject="Test",
                    heading="Test",
                    fields=[("Full name", "Sara")],
                    reply_to="sara@example.com",
                )
