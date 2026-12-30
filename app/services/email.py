import html as html_lib
import logging
import re
import smtplib
from email.message import EmailMessage
from typing import Any

import httpx

from app.core.config import settings
from app.core.runtime import is_production_environment

logger = logging.getLogger(__name__)

RESEND_API_URL = "https://api.resend.com/emails"
VERIFIED_SENDER_DOMAIN = "tx.happyexchange.net"


class EmailSendError(Exception):
    """Raised when verification email delivery fails."""

    def __init__(
        self,
        message: str,
        *,
        status_code: int | None = None,
        resend_body: str | None = None,
    ):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.resend_body = resend_body


def _clean_api_key(raw: str) -> str:
    """Strip whitespace/quotes that often break Bearer auth in hosted envs."""
    key = (raw or "").strip()
    if len(key) >= 2 and key[0] == key[-1] and key[0] in "\"'":
        key = key[1:-1].strip()
    return key


def parse_from_domain(email_from: str) -> str:
    """Extract domain from 'Name <user@domain.com>' or plain address."""
    value = (email_from or "").strip()
    match = re.search(r"<([^>]+)>", value)
    address = match.group(1).strip() if match else value
    if "@" not in address:
        return ""
    return address.split("@", 1)[1].strip().lower()


def smtp_configured() -> bool:
    return bool((settings.SMTP_HOST or "").strip())


def get_email_delivery_mode() -> str:
    """Choose how outbound email is delivered.

    Production uses Resend (or terminal_fallback if the key is missing).
    Local/development never uses Resend, so test addresses cannot reach real
    inboxes: SMTP (Mailpit) when SMTP_HOST is set, otherwise the terminal.
    """
    if is_production_environment():
        if _clean_api_key(settings.RESEND_API_KEY):
            return "resend"
        return "terminal_fallback"
    if smtp_configured():
        return "smtp"
    return "terminal_fallback"


def get_resend_mode() -> str:
    """Backward-compatible delivery mode name (includes local smtp)."""
    return get_email_delivery_mode()


def get_email_diagnostics() -> dict[str, Any]:
    """Safe email config snapshot — never exposes secrets."""
    email_from = (settings.EMAIL_FROM or "").strip()
    domain = parse_from_domain(email_from)
    key_configured = bool(_clean_api_key(settings.RESEND_API_KEY))
    smtp_host = (settings.SMTP_HOST or "").strip()
    return {
        "resend_key_configured": key_configured,
        "email_from": email_from,
        "email_from_domain": domain,
        "expected_sender_domain": VERIFIED_SENDER_DOMAIN,
        "sender_domain_matches_verified": domain == VERIFIED_SENDER_DOMAIN,
        "app_base_url": settings.APP_BASE_URL.rstrip("/"),
        "admin_panel_url": settings.ADMIN_PANEL_URL.rstrip("/"),
        "resend_mode": get_resend_mode(),
        "email_delivery_mode": get_email_delivery_mode(),
        "smtp_configured": bool(smtp_host),
        "smtp_host": smtp_host or None,
        "smtp_port": settings.SMTP_PORT,
        "is_production": is_production_environment(),
    }


def build_verification_email_content(token: str) -> dict[str, str]:
    """Build verification email fields without sending."""
    verify_link = f"{settings.APP_BASE_URL.rstrip('/')}/verify-email?token={token}"
    plain_text = (
        "Please verify your email to start listing items, requesting items, "
        "chatting, and reviewing exchanges.\n\n"
        f"{verify_link}\n\n"
        "This link expires in 24 hours."
    )
    return {
        "subject": "Verify your Happiness Exchange account",
        "verify_link": verify_link,
        "html": _verification_html(verify_link),
        "text": plain_text,
    }


def build_admin_invite_link(token: str) -> str:
    """Build accept-invite URL on the admin panel (never the public app URL)."""
    return f"{settings.ADMIN_PANEL_URL.rstrip('/')}/accept-invite?token={token}"


def _verification_html(verify_link: str) -> str:
    return f"""
    <html>
      <body style="font-family: sans-serif; line-height: 1.6; color: #1f1f1f;">
        <h2 style="color: #8b4cf6;">Welcome to Happiness Exchange</h2>
        <p>Please verify your email to start listing items, requesting items, chatting, and reviewing exchanges.</p>
        <div style="margin-top: 24px; margin-bottom: 24px;">
            <a href="{verify_link}" style="background-color: #8b4cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Verify Email</a>
        </div>
        <p style="font-size: 12px; color: #68766d;">This link expires in 24 hours.</p>
        <p style="font-size: 12px; color: #68766d;">If the button above does not work, copy and paste this link into your browser:<br/>{verify_link}</p>
      </body>
    </html>
    """


ROLE_LABELS = {
    "courier": "Courier",
    "moderator": "Moderator",
    "admin": "Admin",
    "super_admin": "Super Admin",
}


def _sanitize_header_email(raw: str | None) -> str | None:
    """Validate and sanitize an optional Reply-To address to prevent header injection."""
    if not raw:
        return None
    value = raw.strip()
    if any(ch in value for ch in ("\r", "\n", "\x00", ",", ";", "<", ">")):
        return None
    if "@" not in value or len(value) > 254 or any(ch.isspace() for ch in value):
        return None
    return value


def _post_resend_email(
    to_email: str,
    subject: str,
    html: str,
    plain_text: str,
    *,
    reply_to: str | None = None,
) -> bool:
    """
    Send email via Resend.

    Returns True when Resend accepts the message, False when RESEND_API_KEY is
    not configured (dev terminal fallback). Raises EmailSendError on failure.
    """
    api_key = _clean_api_key(settings.RESEND_API_KEY)
    email_from = (settings.EMAIL_FROM or "").strip()
    normalized_to = to_email.strip().lower()

    if not api_key:
        logger.warning(
            "RESEND_API_KEY not configured (resend_key_configured=false). "
            "Email not sent to %s. Subject: %s",
            normalized_to,
            subject,
        )
        print(f"\n[DEV] Email to {normalized_to}\nSubject: {subject}\n{plain_text}\n")
        return False

    from_domain = parse_from_domain(email_from)
    if from_domain and from_domain != VERIFIED_SENDER_DOMAIN:
        logger.warning(
            "EMAIL_FROM domain '%s' does not match verified Resend domain '%s'. "
            "Resend may return 403. EMAIL_FROM=%s",
            from_domain,
            VERIFIED_SENDER_DOMAIN,
            email_from,
        )

    payload = {
        "from": email_from,
        "to": [normalized_to],
        "subject": subject,
        "html": html,
        "text": plain_text,
    }
    safe_reply_to = _sanitize_header_email(reply_to)
    if safe_reply_to:
        payload["reply_to"] = safe_reply_to

    logger.info(
        "Sending Resend email to=%s from=%s subject=%s",
        normalized_to,
        email_from,
        subject,
    )

    try:
        with httpx.Client(timeout=15.0) as client:
            response = client.post(
                RESEND_API_URL,
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
            )

        if response.is_success:
            logger.info(
                "Resend email accepted for %s (status=%s subject=%s)",
                normalized_to,
                response.status_code,
                subject,
            )
            return True

        body = response.text
        logger.error(
            "Resend API failure: status=%s to=%s from=%s subject=%s body=%s",
            response.status_code,
            normalized_to,
            email_from,
            subject,
            body[:500],
        )
        raise EmailSendError(
            _friendly_resend_error(response.status_code, body, email_from),
            status_code=response.status_code,
            resend_body=body,
        )

    except EmailSendError:
        raise
    except httpx.HTTPError as exc:
        logger.error(
            "Resend HTTP transport error to=%s from=%s subject=%s error=%s",
            normalized_to,
            email_from,
            subject,
            exc,
        )
        raise EmailSendError(f"Could not reach Resend API: {exc}") from exc
    except Exception as exc:
        logger.error(
            "Unexpected email send error to=%s from=%s subject=%s error=%s",
            normalized_to,
            email_from,
            subject,
            exc,
        )
        raise EmailSendError(f"Unexpected email send error: {exc}") from exc


def _post_smtp_email(
    to_email: str,
    subject: str,
    html: str,
    plain_text: str,
    *,
    reply_to: str | None = None,
) -> bool:
    """Send email through a local SMTP sink such as Mailpit.

    Used only in non-production. Failures fall back to the terminal so local
    signup is not blocked if Mailpit is not running.
    """
    host = (settings.SMTP_HOST or "").strip()
    port = int(settings.SMTP_PORT or 1025)
    email_from = (settings.EMAIL_FROM or "").strip() or "dev@localhost"
    normalized_to = to_email.strip().lower()

    message = EmailMessage()
    message["From"] = email_from
    message["To"] = normalized_to
    message["Subject"] = subject
    safe_reply_to = _sanitize_header_email(reply_to)
    if safe_reply_to:
        message["Reply-To"] = safe_reply_to
    message.set_content(plain_text)
    message.add_alternative(html, subtype="html")

    logger.info(
        "Sending SMTP email to=%s host=%s port=%s subject=%s",
        normalized_to,
        host,
        port,
        subject,
    )
    try:
        with smtplib.SMTP(host, port, timeout=10) as smtp:
            if settings.SMTP_STARTTLS:
                smtp.starttls()
            smtp_user = (settings.SMTP_USER or "").strip()
            if smtp_user:
                smtp.login(smtp_user, settings.SMTP_PASSWORD or "")
            smtp.send_message(message)
        logger.info("SMTP email accepted for %s (subject=%s)", normalized_to, subject)
        return True
    except Exception as exc:
        logger.warning(
            "Local SMTP delivery failed to=%s host=%s port=%s error=%s. "
            "Printing the message to the terminal instead.",
            normalized_to,
            host,
            port,
            exc,
        )
        print(f"\n[DEV] Email to {normalized_to}\nSubject: {subject}\n{plain_text}\n")
        return False


def _deliver_email(
    to_email: str,
    subject: str,
    html: str,
    plain_text: str,
    *,
    reply_to: str | None = None,
) -> bool:
    """Route email to local SMTP, Resend, or the terminal fallback."""
    mode = get_email_delivery_mode()
    if mode == "smtp":
        return _post_smtp_email(to_email, subject, html, plain_text, reply_to=reply_to)
    return _post_resend_email(to_email, subject, html, plain_text, reply_to=reply_to)


def send_inquiry_email(
    *,
    subject: str,
    heading: str,
    fields: list[tuple[str, str]],
    reply_to: str,
) -> bool:
    """Send a Community or Volunteer form submission to INQUIRY_EMAIL_TO.

    Never lets caller choose the recipient. Returns True only when the mail
    transport accepts the message. Raises EmailSendError when misconfigured
    or rejected.
    """
    recipient = _sanitize_header_email(settings.INQUIRY_EMAIL_TO)
    if not recipient:
        raise EmailSendError(
            "Inquiry recipient email is not configured on the server."
        )

    safe_reply_to = _sanitize_header_email(reply_to)
    if not safe_reply_to:
        raise EmailSendError("Invalid applicant email address.")

    clean_subject = re.sub(r"[\r\n\x00]+", " ", subject).strip()[:160]
    plain_lines = [heading, ""]
    html_rows = []
    for label, value in fields:
        clean_value = str(value or "").strip()
        plain_lines.append(f"{label}: {clean_value}")
        escaped_label = html_lib.escape(label, quote=True)
        escaped_value = html_lib.escape(clean_value, quote=True).replace("\n", "<br/>")
        html_rows.append(
            f"<tr>"
            f'<td style="padding:8px 12px 8px 0;font-weight:700;vertical-align:top;color:#1a1a2e;">{escaped_label}</td>'
            f'<td style="padding:8px 0;vertical-align:top;color:#3f3d56;">{escaped_value}</td>'
            f"</tr>"
        )

    plain_text = "\n".join(plain_lines)
    html_body = f"""
    <html>
      <body style="font-family: 'Plus Jakarta Sans', sans-serif; line-height: 1.6; color: #1a1a2e;">
        <h2 style="color: #6b3bd1; margin-bottom: 16px;">{html_lib.escape(heading, quote=True)}</h2>
        <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
          {''.join(html_rows)}
        </table>
      </body>
    </html>
    """
    return _deliver_email(
        recipient,
        clean_subject,
        html_body,
        plain_text,
        reply_to=safe_reply_to,
    )


def _friendly_resend_error(status_code: int, body: str, from_address: str) -> str:
    body_lower = (body or "").lower()
    domain = parse_from_domain(from_address)

    if status_code == 401 or (status_code == 403 and ("api key" in body_lower or "invalid" in body_lower or "unauthorized" in body_lower)):
        return (
            "Resend rejected the API key (401). "
            "In Hugging Face Secrets, set RESEND_API_KEY to a valid re_... key from "
            "https://resend.com/api-keys — no quotes, no extra spaces, copy the full key."
        )

    if status_code == 403:
        if "domain" in body_lower or "not verified" in body_lower or "from" in body_lower:
            return (
                f"Resend rejected the sender address ({from_address}). "
                f"Use your verified domain: Happiness Exchange <verify@{VERIFIED_SENDER_DOMAIN}>. "
                f"Current domain: {domain or 'unknown'}."
            )
        return (
            f"Resend returned 403 Forbidden. Sender: {from_address}. "
            f"Verify RESEND_API_KEY and that EMAIL_FROM uses @{VERIFIED_SENDER_DOMAIN}."
        )

    if status_code == 422:
        return f"Resend rejected the email payload (422). Sender: {from_address}. Response: {body[:200]}"

    return f"Resend email failed (HTTP {status_code}). Sender: {from_address}."


def send_verification_email(to_email: str, token: str) -> None:
    """Send a verification email.

    Local/dev: SMTP (Mailpit) when SMTP_HOST is set; otherwise prints the
    verification link to the server terminal. Production: Resend HTTP API.

    Raises EmailSendError when Resend is configured but delivery fails.
    """
    content = build_verification_email_content(token)
    _deliver_email(
        to_email,
        content["subject"],
        content["html"],
        content["text"],
    )


def build_password_reset_email_content(token: str) -> dict[str, str]:
    """Build password-reset email fields without sending."""
    reset_link = f"{settings.APP_BASE_URL.rstrip('/')}/reset-password?token={token}"
    plain_text = (
        "We received a request to reset your Happiness Exchange password.\n\n"
        f"{reset_link}\n\n"
        "This link expires in 60 minutes. If you did not request a reset, you can ignore this email."
    )
    html = f"""
    <html>
      <body style="font-family: sans-serif; line-height: 1.6; color: #1f1f1f;">
        <h2 style="color: #8b4cf6;">Reset your password</h2>
        <p>We received a request to reset your Happiness Exchange password.</p>
        <div style="margin-top: 24px; margin-bottom: 24px;">
            <a href="{reset_link}" style="background-color: #8b4cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset password</a>
        </div>
        <p style="font-size: 12px; color: #68766d;">This link expires in 60 minutes.</p>
        <p style="font-size: 12px; color: #68766d;">If you did not request a reset, you can ignore this email.</p>
        <p style="font-size: 12px; color: #68766d;">If the button above does not work, copy and paste this link into your browser:<br/>{reset_link}</p>
      </body>
    </html>
    """
    return {
        "subject": "Reset your Happiness Exchange password",
        "reset_link": reset_link,
        "html": html,
        "text": plain_text,
    }


def send_password_reset_email(to_email: str, token: str) -> None:
    """Send a password-reset email (same delivery path as verification)."""
    content = build_password_reset_email_content(token)
    _deliver_email(
        to_email,
        content["subject"],
        content["html"],
        content["text"],
    )


def _team_invite_html(
    *,
    recipient_name: str,
    inviter_name: str,
    role_label: str,
    action_url: str,
    action_label: str,
    intro_text: str,
) -> str:
    return f"""
    <html>
      <body style="font-family: sans-serif; line-height: 1.6; color: #1f1f1f;">
        <h2 style="color: #8b4cf6;">Admin team invitation</h2>
        <p>Hi {recipient_name},</p>
        <p>
          <strong>{inviter_name}</strong> has invited you to join the Happiness Exchange admin team
          as <strong>{role_label}</strong>.
        </p>
        <p>{intro_text}</p>
        <div style="margin-top: 24px; margin-bottom: 24px;">
            <a href="{action_url}" style="background-color: #8b4cf6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">{action_label}</a>
        </div>
        <p style="font-size: 12px; color: #68766d;">If the button above does not work, copy and paste this link into your browser:<br/>{action_url}</p>
      </body>
    </html>
    """


def send_team_invite_email(
    *,
    to_email: str,
    recipient_name: str,
    inviter_name: str,
    role: str,
    setup_link: str | None = None,
) -> bool:
    """
    Notify a user that they were invited to the admin team.

    When setup_link is provided, the email is for a newly created staff account
    and includes a password-setup link. Otherwise it points to the admin login page.

    Returns True when Resend accepts the message, False when email is not
    configured (dev fallback). Raises EmailSendError when configured but fails.
    """
    role_label = ROLE_LABELS.get(role, role.replace("_", " ").title())
    admin_panel_url = settings.ADMIN_PANEL_URL.rstrip("/")
    recipient = recipient_name.strip() or to_email
    inviter = inviter_name.strip() or "A super admin"

    if setup_link:
        action_url = setup_link
        action_label = "Accept invite & set password"
        intro_text = "Use the link below to set your password and open the admin panel. This link expires in 7 days."
        plain_text = (
            f"Hi {recipient},\n\n"
            f"{inviter} has invited you to the Happiness Exchange admin team as {role_label}.\n\n"
            f"Set your password and open the admin panel:\n{setup_link}\n\n"
            "This link expires in 7 days."
        )
    else:
        action_url = admin_panel_url
        action_label = "Open admin panel"
        intro_text = "Open the admin panel and sign in with your staff password."
        plain_text = (
            f"Hi {recipient},\n\n"
            f"{inviter} has added you to the Happiness Exchange admin team as {role_label}.\n\n"
            f"Open the admin panel:\n{admin_panel_url}\n"
        )

    return _deliver_email(
        to_email,
        "You've been invited to the Happiness Exchange admin team",
        _team_invite_html(
            recipient_name=recipient,
            inviter_name=inviter,
            role_label=role_label,
            action_url=action_url,
            action_label=action_label,
            intro_text=intro_text,
        ),
        plain_text,
    )
