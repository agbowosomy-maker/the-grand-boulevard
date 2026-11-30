
from django.core.exceptions import ValidationError
from django.db import transaction

from .models import Reservation


ALLOWED_TRANSITIONS = {
    Reservation.Status.REQUESTED: {
        Reservation.Status.CONFIRMED,
        Reservation.Status.REJECTED,
        Reservation.Status.CANCELLED,
    },
    Reservation.Status.CONFIRMED: {
        Reservation.Status.CANCELLED,
        Reservation.Status.COMPLETED,
        Reservation.Status.NO_SHOW,
    },
    Reservation.Status.REJECTED: set(),
    Reservation.Status.CANCELLED: set(),
    Reservation.Status.COMPLETED: set(),
    Reservation.Status.NO_SHOW: set(),
}


@transaction.atomic
def update_reservation_status(
    reservation,
    new_status,
):
    valid_statuses = {
        value for value, label in Reservation.Status.choices
    }

    if new_status not in valid_statuses:
        raise ValidationError("Invalid reservation status.")

    reservation = Reservation.objects.select_for_update().get(
        pk=reservation.pk
    )

    allowed = ALLOWED_TRANSITIONS.get(reservation.status, set())

    if new_status not in allowed:
        raise ValidationError(
            f"Cannot change a reservation from "
            f"{reservation.status} to {new_status}."
        )

    reservation.status = new_status
    reservation.save(update_fields=["status", "updated_at"])

    return reservation
