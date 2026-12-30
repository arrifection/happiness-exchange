"""Public Community & Volunteer inquiry form submission endpoint.

Forwards validated form data to the server-configured INQUIRY_EMAIL_TO inbox
without storing anything in the database.
"""
import logging
import re
from typing import Literal

from fastapi import APIRouter, HTTPException, Request, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

from app.core.slowapi_limiter import limiter
from app.services.email import EmailSendError, send_inquiry_email

logger = logging.getLogger(__name__)

router = APIRouter()

COMMUNITY_JOIN_OPTIONS = frozenset({
    "Community Member",
    "Volunteer / Contributor",
    "Partner / Supporter",
})

VOLUNTEER_ROLE_OPTIONS = frozenset({
    "Media & Awareness",
    "Community Support",
    "Community Ambassador",
    "Other",
})

_WHATSAPP_RE = re.compile(r"^[0-9+\-() ]{6,30}$")


def _clean_single_line(value: str | None) -> str:
    if value is None:
        return ""
    return re.sub(r"[\r\n\x00]+", " ", str(value)).strip()


def _clean_multiline(value: str | None) -> str:
    if value is None:
        return ""
    return str(value).replace("\x00", "").strip()


class InquiryRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    form_type: Literal["community", "volunteer"]
    full_name: str = Field(min_length=2, max_length=120)
    email: EmailStr = Field(max_length=254)
    city: str = Field(min_length=2, max_length=100)
    join_as: str = Field(default="", max_length=80)
    whatsapp: str = Field(default="", max_length=30)
    preferred_role: str = Field(default="", max_length=80)
    skills: str = Field(default="", max_length=1500)
    why_join: str = Field(default="", max_length=1500)
    # Hidden spam-trap (honeypot) field — real users leave it empty.
    website: str = Field(default="", max_length=200)

    @field_validator("full_name", "city", "join_as", "preferred_role", "whatsapp", mode="before")
    @classmethod
    def sanitize_single_line_fields(cls, value):
        return _clean_single_line(value)

    @field_validator("skills", "why_join", mode="before")
    @classmethod
    def sanitize_multiline_fields(cls, value):
        return _clean_multiline(value)

    @model_validator(mode="after")
    def validate_form_specific_fields(self):
        # Allow honeypot submissions through silently so bots get no signal.
        if self.website:
            return self

        if self.form_type == "community":
            if self.join_as not in COMMUNITY_JOIN_OPTIONS:
                raise ValueError("Please choose how you would like to join.")
        elif self.form_type == "volunteer":
            if not _WHATSAPP_RE.match(self.whatsapp):
                raise ValueError("Please enter a valid WhatsApp number.")
            if self.preferred_role not in VOLUNTEER_ROLE_OPTIONS:
                raise ValueError("Please choose a preferred volunteer role.")
            if len(self.skills) < 2:
                raise ValueError("Please share your skills or experience.")
            if len(self.why_join) < 2:
                raise ValueError("Please tell us why you want to join.")
        return self


@router.post("/inquiries", status_code=status.HTTP_200_OK)
@limiter.limit("5/minute")
async def submit_inquiry(request: Request, payload: InquiryRequest):
    """Email a Community or Volunteer form submission to the team inbox."""
    del request

    # Honeypot triggered — discard silently without sending email.
    if payload.website:
        logger.info("Discarded inquiry submission triggered by honeypot field.")
        return {
            "status": "received",
            "message": "Thank you, we received your request.",
        }

    applicant_email = str(payload.email).strip().lower()
    if payload.form_type == "community":
        subject = f"Community join request — {payload.full_name}"
        heading = "New Community Join Request"
        fields = [
            ("Full name", payload.full_name),
            ("Email", applicant_email),
            ("City", payload.city),
            ("Joining as", payload.join_as),
        ]
    else:
        subject = f"Volunteer application — {payload.full_name}"
        heading = "New Volunteer Application"
        fields = [
            ("Full name", payload.full_name),
            ("Email", applicant_email),
            ("WhatsApp", payload.whatsapp),
            ("City", payload.city),
            ("Preferred role", payload.preferred_role),
            ("Skills / experience", payload.skills),
            ("Why they want to join", payload.why_join),
        ]

    try:
        accepted = send_inquiry_email(
            subject=subject,
            heading=heading,
            fields=fields,
            reply_to=applicant_email,
        )
    except EmailSendError as exc:
        logger.error("Inquiry email failed (%s): %s", payload.form_type, exc.message)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "We could not send your request right now. "
                "Please email info@happyexchange.net or message us on WhatsApp."
            ),
        )

    if not accepted:
        logger.error("Inquiry email transport did not accept (%s).", payload.form_type)
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "We could not send your request right now. "
                "Please email info@happyexchange.net or message us on WhatsApp."
            ),
        )

    return {
        "status": "received",
        "message": "Thank you, we received your request.",
    }
