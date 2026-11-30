from django.db.models import Q
from django.utils import timezone

from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdministrator

from .models import Reservation, ReservationSlot
from .serializers import (
    AdminReservationSlotSerializer,
    ReservationSerializer,
    ReservationCreateSerializer,
    ReservationSlotSerializer,
)
from .services import update_reservation_status


class AvailableReservationSlotsView(generics.ListAPIView):
    serializer_class = ReservationSlotSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        selected_date = self.request.query_params.get("date")

        queryset = ReservationSlot.objects.filter(
            is_open=True,
            date__gt=timezone.localdate(),
        )

        if selected_date:
            queryset = queryset.filter(date=selected_date)

        return queryset.order_by("date", "time")


class CustomerReservationListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Reservation.objects.filter(
            customer=self.request.user
        ).select_related("slot")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ReservationCreateSerializer

        return ReservationSerializer


class CustomerReservationDetailView(generics.RetrieveAPIView):
    serializer_class = ReservationSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = "reference"

    def get_queryset(self):
        return Reservation.objects.filter(
            customer=self.request.user
        ).select_related("slot")


class CustomerCancelReservationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, reference):
        reservation = Reservation.objects.filter(
            customer=request.user,
            reference=reference,
        ).first()

        if not reservation:
            return Response(
                {"detail": "Reservation not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if reservation.slot.date <= timezone.localdate():
            return Response(
                {
                    "detail": (
                        "Reservations cannot be cancelled "
                        "on or after their reservation date."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            reservation = update_reservation_status(
                reservation,
                Reservation.Status.CANCELLED,
            )
        except ValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            ReservationSerializer(reservation).data,
            status=status.HTTP_200_OK,
        )


class AdminReservationListView(generics.ListAPIView):
    serializer_class = ReservationSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get_queryset(self):
        queryset = Reservation.objects.select_related(
            "customer",
            "slot",
        ).all()

        selected_status = self.request.query_params.get("status")
        search = self.request.query_params.get("search")

        if selected_status:
            queryset = queryset.filter(status=selected_status)

        if search:
            queryset = queryset.filter(
                Q(customer_name__icontains=search)
                | Q(customer_email__icontains=search)
                | Q(customer_phone__icontains=search)
                | Q(reference__icontains=search)
            )

        return queryset.order_by("-created_at")


class AdminReservationStatusView(APIView):
    permission_classes = [IsAuthenticated, IsAdministrator]

    def patch(self, request, reference):
        reservation = Reservation.objects.filter(
            reference=reference
        ).first()

        if not reservation:
            return Response(
                {"detail": "Reservation not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        new_status = request.data.get("status")

        try:
            reservation = update_reservation_status(
                reservation,
                new_status,
            )
        except ValidationError as exc:
            return Response(
                {"detail": exc.messages},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            ReservationSerializer(reservation).data,
            status=status.HTTP_200_OK,
        )


class AdminReservationSlotListCreateView(
    generics.ListCreateAPIView
):
    serializer_class = AdminReservationSlotSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get_queryset(self):
        return ReservationSlot.objects.all().order_by(
            "date", "time"
        )


class AdminReservationSlotDetailView(
    generics.RetrieveUpdateAPIView
):
    serializer_class = AdminReservationSlotSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]
    queryset = ReservationSlot.objects.all()
