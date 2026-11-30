from django.contrib import admin

from .models import Order, OrderItem, OrderStatusHistory


class OrderItemInline(admin.TabularInline):

    model = OrderItem
    extra = 0
    readonly_fields = (
        "food",
        "food_name",
        "unit_price",
        "quantity",
        "line_total",
    )

    can_delete = False


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = (
        "reference",
        "customer_name",
        "fulfilment_method",
        "total_amount",
        "payment_status",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
        "payment_status",
        "fulfilment_method",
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
        "customer",
        "subtotal",
        "delivery_fee",
        "total_amount",
        "created_at",
        "updated_at",
    )

    inlines = [OrderItemInline]

    ordering = ("-created_at",)


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):

    list_display = (
        "food_name",
        "order",
        "quantity",
        "unit_price",
        "line_total",
    )

    readonly_fields = (
        "order",
        "food",
        "food_name",
        "unit_price",
        "quantity",
        "line_total",
    )


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):

    list_display = (
        "order",
        "previous_status",
        "new_status",
        "changed_by",
        "created_at",
    )

    list_filter = (
        "new_status",
        "created_at",
    )

    search_fields = (
        "order__reference",
        "order__customer_name",
    )

    readonly_fields = (
        "order",
        "previous_status",
        "new_status",
        "changed_by",
        "note",
        "created_at",
    )
