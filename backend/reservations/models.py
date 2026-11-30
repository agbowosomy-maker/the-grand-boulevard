
import uuid

from django.conf import settings
from django.db import models
from django.db.models import Q


class ReservationSlot(models.Model):
    date = models.DateField()
    time = models.TimeField()

    # Maximum number of guests allowed in this slot.
    capacity = models.PositiveIntegerField()

    is_open = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["date", "time"]
        constraints = [
            models.UniqueConstraint(
                fields=["date", "time"],
                name="unique_reservation_date_time",
            ),
            models.CheckConstraint(
                condition=Q(capacity__gt=0),
                name="reservation_slot_capacity_positive",
            ),
        ]

    def __str__(self):
        return f"{self.date} at {self.time}"


class Reservation(models.Model):

    class Status(models.TextChoices):
        REQUESTED = "requested", "Requested"
        CONFIRMED = "confirmed", "Confirmed"
        REJECTED = "rejected", "Rejected"
        CANCELLED = "cancelled", "Cancelled"
        COMPLETED = "completed", "Completed"
        NO_SHOW = "no_show", "No-show"

    reference = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
    )

    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="reservations",
    )

    slot = models.ForeignKey(
        ReservationSlot,
        on_delete=models.PROTECT,
        related_name="reservations",
    )

    guest_count = models.PositiveIntegerField()

    customer_name = models.CharField(max_length=150)
    customer_email = models.EmailField()
    customer_phone = models.CharField(max_length=30)

    special_requests = models.TextField(blank=True)

    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.REQUESTED,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        constraints = [
            models.CheckConstraint(
                condition=Q(guest_count__gt=0),
                name="reservation_guest_count_positive",
            ),
        ]

    def __str__(self):
        return f"{self.reference} - {self.customer_name}"
