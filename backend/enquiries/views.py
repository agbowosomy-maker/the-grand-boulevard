
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdministrator

from .models import CateringEnquiry, PrivateEventEnquiry
from .serializers import (
    CateringEnquirySerializer,
    PrivateEventEnquirySerializer,
    AdminCateringEnquirySerializer,
    AdminPrivateEventEnquirySerializer,
)
from .services import cancel_enquiry


class CustomerEnquiryQuerysetMixin:
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.model.objects.filter(
            customer=self.request.user
        )


class CateringEnquiryListCreateView(
    CustomerEnquiryQuerysetMixin,
    generics.ListCreateAPIView,
):
    model = CateringEnquiry
    serializer_class = CateringEnquirySerializer

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class CateringEnquiryDetailView(
    CustomerEnquiryQuerysetMixin,
    generics.RetrieveAPIView,
):
    model = CateringEnquiry
    serializer_class = CateringEnquirySerializer


class PrivateEventEnquiryListCreateView(
    CustomerEnquiryQuerysetMixin,
    generics.ListCreateAPIView,
):
    model = PrivateEventEnquiry
    serializer_class = PrivateEventEnquirySerializer

    def perform_create(self, serializer):
        serializer.save(customer=self.request.user)


class PrivateEventEnquiryDetailView(
    CustomerEnquiryQuerysetMixin,
    generics.RetrieveAPIView,
):
    model = PrivateEventEnquiry
    serializer_class = PrivateEventEnquirySerializer


class CancelEnquiryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, enquiry_type, pk):
        models = {
            "catering": CateringEnquiry,
            "private-events": PrivateEventEnquiry,
        }

        model = models.get(enquiry_type)

        if model is None:
            return Response(
                {"detail": "Invalid enquiry type."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        enquiry = generics.get_object_or_404(
            model,
            pk=pk,
            customer=request.user,
        )

        try:
            cancel_enquiry(enquiry)
        except DjangoValidationError as exc:
            raise ValidationError(exc.message_dict if hasattr(
                exc, "message_dict"
            ) else exc.messages)

        return Response(
            {"detail": "Enquiry cancelled successfully."},
            status=status.HTTP_200_OK,
        )


class AdminEnquiryQuerysetMixin:
    permission_classes = [permissions.IsAuthenticated, IsAdministrator]

    def get_queryset(self):
        queryset = self.model.objects.select_related("customer")

        search = self.request.query_params.get("search")
        enquiry_status = self.request.query_params.get("status")

        if search:
            queryset = queryset.filter(
                Q(contact_name__icontains=search)
                | Q(contact_email__icontains=search)
                | Q(contact_phone__icontains=search)
                | Q(event_type__icontains=search)
            )

        if enquiry_status:
            queryset = queryset.filter(status=enquiry_status)

        return queryset


class AdminCateringEnquiryListView(
    AdminEnquiryQuerysetMixin,
    generics.ListAPIView,
):
    model = CateringEnquiry
    serializer_class = AdminCateringEnquirySerializer


class AdminCateringEnquiryDetailView(
    AdminEnquiryQuerysetMixin,
    generics.RetrieveUpdateAPIView,
):
    model = CateringEnquiry
    serializer_class = AdminCateringEnquirySerializer


class AdminPrivateEventEnquiryListView(
    AdminEnquiryQuerysetMixin,
    generics.ListAPIView,
):
    model = PrivateEventEnquiry
    serializer_class = AdminPrivateEventEnquirySerializer


class AdminPrivateEventEnquiryDetailView(
    AdminEnquiryQuerysetMixin,
    generics.RetrieveUpdateAPIView,
):
    model = PrivateEventEnquiry
    serializer_class = AdminPrivateEventEnquirySerializer
