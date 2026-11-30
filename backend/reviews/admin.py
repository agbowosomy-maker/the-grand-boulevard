
from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "customer",
        "order_item",
        "rating",
        "moderation_status",
        "created_at",
    )

    list_filter = (
        "moderation_status",
        "rating",
        "created_at",
    )

    search_fields = (
        "customer__email",
        "comment",
        "order_item__food_item__name",
    )

    readonly_fields = (
        "customer",
        "order_item",
        "created_at",
        "updated_at",
        "moderated_at",
    )

    ordering = ("-created_at",)
