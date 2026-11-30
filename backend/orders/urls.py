from django.urls import path

from .views import (
    CheckoutView,
    CustomerOrderListView,
    CustomerOrderDetailView,
)

urlpatterns = [
    path(
        "checkout/",
        CheckoutView.as_view(),
        name="order-checkout",
    ),

    path(
        "",
        CustomerOrderListView.as_view(),
        name="customer-orders",
    ),

    path(
        "<uuid:reference>/",
        CustomerOrderDetailView.as_view(),
        name="customer-order-detail",
    ),
]