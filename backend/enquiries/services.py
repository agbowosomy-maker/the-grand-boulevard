
from django.core.exceptions import ValidationError
from django.utils import timezone

from .models import EnquiryStatus


ADMIN_TRANSITIONS = {
    EnquiryStatus.SUBMITTED: {
        EnquiryStatus.REVIEWING,
        EnquiryStatus.AWAITING_CUSTOMER,
        EnquiryStatus.QUOTED,
        EnquiryStatus.ACCEPTED,
        EnquiryStatus.DECLINED,
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.REVIEWING: {
        EnquiryStatus.AWAITING_CUSTOMER,
        EnquiryStatus.QUOTED,
        EnquiryStatus.ACCEPTED,
        EnquiryStatus.DECLINED,
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.AWAITING_CUSTOMER: {
        EnquiryStatus.REVIEWING,
        EnquiryStatus.QUOTED,
        EnquiryStatus.ACCEPTED,
        EnquiryStatus.DECLINED,
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.QUOTED: {
        EnquiryStatus.REVIEWING,
        EnquiryStatus.AWAITING_CUSTOMER,
        EnquiryStatus.ACCEPTED,
        EnquiryStatus.DECLINED,
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.ACCEPTED: {
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.DECLINED: {
        EnquiryStatus.CLOSED,
    },
    EnquiryStatus.CLOSED: set(),
    EnquiryStatus.CANCELLED: set(),
}


def validate_event_date(event_date):
    if event_date < timezone.localdate():
        raise ValidationError({
            "event_date": "The event date cannot be in the past."
        })


def validate_status_transition(current_status, new_status):
    if current_status == new_status:
        return

    allowed = ADMIN_TRANSITIONS.get(current_status, set())

    if new_status not in allowed:
        raise ValidationError({
            "status": (
                f"Cannot change an enquiry from "
                f"{current_status} to {new_status}."
            )
        })


def cancel_enquiry(enquiry):
    if enquiry.status not in {
        EnquiryStatus.SUBMITTED,
        EnquiryStatus.REVIEWING,
        EnquiryStatus.AWAITING_CUSTOMER,
        EnquiryStatus.QUOTED,
    }:
        raise ValidationError(
            "This enquiry can no longer be cancelled."
        )

    enquiry.status = EnquiryStatus.CANCELLED
    enquiry.save(update_fields=["status", "updated_at"])

    return enquiry
