
from django.urls import path

from .views import (
    AvailableReservationSlotsView,
    CustomerReservationListCreateView,
    CustomerReservationDetailView,
    CustomerCancelReservationView,
    AdminReservationListView,
    AdminReservationStatusView,
    AdminReservationSlotListCreateView,
    AdminReservationSlotDetailView,
)


urlpatterns = [
    # Customer endpoints
    path(
        "slots/",
        AvailableReservationSlotsView.as_view(),
        name="available-reservation-slots",
    ),
    path(
        "",
        CustomerReservationListCreateView.as_view(),
        name="customer-reservations",
    ),
    path(
        "<uuid:reference>/",
        CustomerReservationDetailView.as_view(),
        name="customer-reservation-detail",
    ),
    path(
        "<uuid:reference>/cancel/",
        CustomerCancelReservationView.as_view(),
        name="customer-cancel-reservation",
    ),

    # Administrator endpoints
    path(
        "manage/",
        AdminReservationListView.as_view(),
        name="admin-reservations",
    ),
    path(
        "manage/<uuid:reference>/status/",
        AdminReservationStatusView.as_view(),
        name="admin-reservation-status",
    ),
    path(
        "manage/slots/",
        AdminReservationSlotListCreateView.as_view(),
        name="admin-reservation-slots",
    ),
    path(
        "manage/slots/<int:pk>/",
        AdminReservationSlotDetailView.as_view(),
        name="admin-reservation-slot-detail",
    ),
]
