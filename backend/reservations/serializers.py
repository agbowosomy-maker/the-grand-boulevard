
from django.db import transaction
from django.db.models import Sum
from django.utils import timezone
from rest_framework import serializers

from .models import Reservation, ReservationSlot


ACTIVE_RESERVATION_STATUSES = [
    Reservation.Status.REQUESTED,
    Reservation.Status.CONFIRMED,
]


class ReservationSlotSerializer(serializers.ModelSerializer):
    available_covers = serializers.SerializerMethodField()

    class Meta:
        model = ReservationSlot
        fields = [
            "id",
            "date",
            "time",
            "capacity",
            "available_covers",
            "is_open",
        ]

    def get_available_covers(self, slot):
        reserved = slot.reservations.filter(
            status__in=ACTIVE_RESERVATION_STATUSES
        ).aggregate(total=Sum("guest_count"))["total"] or 0

        return max(slot.capacity - reserved, 0)


class ReservationSerializer(serializers.ModelSerializer):
    slot = ReservationSlotSerializer(read_only=True)

    class Meta:
        model = Reservation
        fields = [
            "reference",
            "slot",
            "guest_count",
            "customer_name",
            "customer_email",
            "customer_phone",
            "special_requests",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields


class ReservationCreateSerializer(serializers.ModelSerializer):
    slot = serializers.PrimaryKeyRelatedField(
        queryset=ReservationSlot.objects.all()
    )

    class Meta:
        model = Reservation
        fields = [
            "slot",
            "guest_count",
            "customer_name",
            "customer_email",
            "customer_phone",
            "special_requests",
        ]

    def validate_guest_count(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "At least one guest is required."
            )
        return value

    def validate_customer_phone(self, value):
        value = value.strip()

        if len(value) < 7:
            raise serializers.ValidationError(
                "Enter a valid contact number."
            )

        return value

    def validate_customer_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Customer name is required."
            )

        return value

    def validate(self, attrs):
        slot = attrs["slot"]

        if not slot.is_open:
            raise serializers.ValidationError({
                "slot": "This reservation slot is closed."
            })

        if slot.date <= timezone.localdate():
            raise serializers.ValidationError({
                "slot": "Please select a future reservation date."
            })

        return attrs

    def create(self, validated_data):
        request = self.context["request"]

        # Lock the slot while checking and creating the reservation.
        # This prevents two simultaneous requests from using the
        # same remaining capacity.
        with transaction.atomic():
            slot = ReservationSlot.objects.select_for_update().get(
                pk=validated_data["slot"].pk
            )

            if not slot.is_open:
                raise serializers.ValidationError({
                    "slot": "This reservation slot is closed."
                })

            if slot.date <= timezone.localdate():
                raise serializers.ValidationError({
                    "slot": "This reservation date is no longer available."
                })

            reserved = Reservation.objects.filter(
                slot=slot,
                status__in=ACTIVE_RESERVATION_STATUSES,
            ).aggregate(total=Sum("guest_count"))["total"] or 0

            available = slot.capacity - reserved

            if validated_data["guest_count"] > available:
                raise serializers.ValidationError({
                    "guest_count": (
                        f"Only {max(available, 0)} guest places "
                        "remain in this slot."
                    )
                })

            return Reservation.objects.create(
                customer=request.user,
                slot=slot,
                **{
                    key: value
                    for key, value in validated_data.items()
                    if key != "slot"
                },
            )


class AdminReservationSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = ReservationSlot
        fields = [
            "id",
            "date",
            "time",
            "capacity",
            "is_open",
        ]

    def validate_capacity(self, value):
        if value < 1:
            raise serializers.ValidationError(
                "Slot capacity must be at least one."
            )
        return value

    def validate_date(self, value):
        from django.utils import timezone

        if value <= timezone.localdate():
            raise serializers.ValidationError(
                "Reservation slots must be created for future dates."
            )
        return value

    def validate(self, attrs):
        slot = self.instance

        if slot:
            new_capacity = attrs.get("capacity", slot.capacity)

            already_reserved = slot.reservations.filter(
                status__in=ACTIVE_RESERVATION_STATUSES
            ).aggregate(total=Sum("guest_count"))["total"] or 0

            if new_capacity < already_reserved:
                raise serializers.ValidationError({
                    "capacity": (
                        "Capacity cannot be lower than the number "
                        "of guests already reserved."
                    )
                })

        return attrs
