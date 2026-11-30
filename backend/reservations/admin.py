
from django.contrib import admin

from .models import Reservation, ReservationSlot


@admin.register(ReservationSlot)
class ReservationSlotAdmin(admin.ModelAdmin):
    list_display = (
        "date",
        "time",
        "capacity",
        "is_open",
    )

    list_filter = (
        "date",
        "is_open",
    )

    ordering = ("date", "time")


@admin.register(Reservation)
class ReservationAdmin(admin.ModelAdmin):
    list_display = (
        "reference",
        "customer_name",
        "guest_count",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
        "created_at",
    )

    search_fields = (
        "reference",
        "customer_name",
        "customer_email",
        "customer_phone",
    )

    readonly_fields = (
        "reference",
        "created_at",
        "updated_at",
    )
