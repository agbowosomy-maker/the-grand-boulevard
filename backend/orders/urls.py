from django.urls import path

from .views import (
    CheckoutView,
    CustomerOrderListView,
    CustomerOrderDetailView,
    CustomerCancelOrderView,
    AdminOrderListView,
    AdminOrderDetailView,
    AdminOrderStatusUpdateView,
)

urlpatterns = [
    # Customer checkout
    path(
        "checkout/",
        CheckoutView.as_view(),
        name="order-checkout",
    ),

    # Administrator order management
    path(
        "admin/",
        AdminOrderListView.as_view(),
        name="admin-orders",
    ),
    path(
        "admin/<uuid:reference>/",
        AdminOrderDetailView.as_view(),
        name="admin-order-detail",
    ),
    path(
        "admin/<uuid:reference>/status/",
        AdminOrderStatusUpdateView.as_view(),
        name="admin-order-status",
    ),

    # Customer orders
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
    path(
        "<uuid:reference>/cancel/",
        CustomerCancelOrderView.as_view(),
        name="customer-order-cancel",
    ),
]
