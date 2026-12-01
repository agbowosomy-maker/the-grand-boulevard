
from django.urls import path

from .views import (
    CateringEnquiryListCreateView,
    CateringEnquiryDetailView,
    PrivateEventEnquiryListCreateView,
    PrivateEventEnquiryDetailView,
    CancelEnquiryView,
    AdminCateringEnquiryListView,
    AdminCateringEnquiryDetailView,
    AdminPrivateEventEnquiryListView,
    AdminPrivateEventEnquiryDetailView,
)

urlpatterns = [
    # Customer catering enquiries
    path(
        "catering/",
        CateringEnquiryListCreateView.as_view(),
        name="catering-enquiries",
    ),
    path(
        "catering/<int:pk>/",
        CateringEnquiryDetailView.as_view(),
        name="catering-enquiry-detail",
    ),

    # Customer private-event enquiries
    path(
        "private-events/",
        PrivateEventEnquiryListCreateView.as_view(),
        name="private-event-enquiries",
    ),
    path(
        "private-events/<int:pk>/",
        PrivateEventEnquiryDetailView.as_view(),
        name="private-event-enquiry-detail",
    ),

    # Customer cancellation
    path(
        "<str:enquiry_type>/<int:pk>/cancel/",
        CancelEnquiryView.as_view(),
        name="cancel-enquiry",
    ),

    # Administrator catering management
    path(
        "manage/catering/",
        AdminCateringEnquiryListView.as_view(),
        name="manage-catering-enquiries",
    ),
    path(
        "manage/catering/<int:pk>/",
        AdminCateringEnquiryDetailView.as_view(),
        name="manage-catering-enquiry-detail",
    ),

    # Administrator private-event management
    path(
        "manage/private-events/",
        AdminPrivateEventEnquiryListView.as_view(),
        name="manage-private-event-enquiries",
    ),
    path(
        "manage/private-events/<int:pk>/",
        AdminPrivateEventEnquiryDetailView.as_view(),
        name="manage-private-event-enquiry-detail",
    ),
]
