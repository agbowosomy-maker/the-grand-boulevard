from django.db import transaction
from django.db.models import Q

from rest_framework import generics, status
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsAdministrator

from .models import Order
from .serializers import (
    AdminOrderStatusSerializer,
    CheckoutSerializer,
    OrderSerializer,
)
from .services import update_order_status


class CheckoutView(generics.GenericAPIView):

    serializer_class = CheckoutSerializer
    permission_classes = [IsAuthenticated]

    def post(self, request, *args, **kwargs):

        serializer = self.get_serializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        order = serializer.save()

        response_serializer = OrderSerializer(order)

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )


class CustomerOrderListView(generics.ListAPIView):

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return (
            Order.objects
            .filter(customer=self.request.user)
            .prefetch_related("items", "status_history")
        )


class CustomerOrderDetailView(generics.RetrieveAPIView):

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    lookup_field = "reference"

    def get_queryset(self):
        return (
            Order.objects
            .filter(customer=self.request.user)
            .prefetch_related("items", "status_history")
        )


class CustomerCancelOrderView(generics.GenericAPIView):

    permission_classes = [IsAuthenticated]

    def post(self, request, reference):

        with transaction.atomic():

            order = (
                Order.objects
                .select_for_update()
                .filter(
                    reference=reference,
                    customer=request.user,
                )
                .first()
            )

            if order is None:
                return Response(
                    {"detail": "Order not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if order.status != Order.Status.PENDING:
                raise ValidationError({
                    "detail": (
                        "This order can no longer be cancelled "
                        "through your account. Please contact "
                        "the restaurant."
                    )
                })

            update_order_status(
                order,
                Order.Status.CANCELLED,
                changed_by=request.user,
            )

        return Response(
            {
                "message": "Your order has been cancelled.",
                "order": OrderSerializer(order).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminOrderListView(generics.ListAPIView):

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]

    def get_queryset(self):
        queryset = (
            Order.objects
            .select_related("customer")
            .prefetch_related("items", "status_history")
        )

        search = self.request.query_params.get("search")
        order_status = self.request.query_params.get("status")
        fulfilment = self.request.query_params.get("fulfilment")

        if search:
            queryset = queryset.filter(
                Q(reference__icontains=search)
                | Q(customer_name__icontains=search)
                | Q(customer_email__icontains=search)
                | Q(customer_phone__icontains=search)
            )

        if order_status:
            queryset = queryset.filter(status=order_status)

        if fulfilment:
            queryset = queryset.filter(
                fulfilment_method=fulfilment
            )

        return queryset


class AdminOrderDetailView(generics.RetrieveAPIView):

    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]
    lookup_field = "reference"

    queryset = (
        Order.objects
        .select_related("customer")
        .prefetch_related("items", "status_history")
    )


class AdminOrderStatusUpdateView(generics.GenericAPIView):

    serializer_class = AdminOrderStatusSerializer
    permission_classes = [IsAuthenticated, IsAdministrator]

    def patch(self, request, reference):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        with transaction.atomic():
            order = (
                Order.objects
                .select_for_update()
                .filter(reference=reference)
                .first()
            )

            if order is None:
                return Response(
                    {"detail": "Order not found."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            update_order_status(
                order,
                new_status,
                changed_by=request.user,
            )

            order.refresh_from_db()

        return Response(
            OrderSerializer(order).data,
            status=status.HTTP_200_OK,
        )
