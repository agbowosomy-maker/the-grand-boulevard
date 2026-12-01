
from django.contrib import admin

from .models import CateringEnquiry, PrivateEventEnquiry


class BaseEnquiryAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "contact_name",
        "contact_email",
        "event_date",
        "guest_count",
        "status",
        "created_at",
    )
    list_filter = ("status", "event_date", "created_at")
    search_fields = (
        "contact_name",
        "contact_email",
        "contact_phone",
    )
    readonly_fields = ("created_at", "updated_at", "responded_at")
    ordering = ("-created_at",)


@admin.register(CateringEnquiry)
class CateringEnquiryAdmin(BaseEnquiryAdmin):
    list_display = BaseEnquiryAdmin.list_display + (
        "service_style",
    )


@admin.register(PrivateEventEnquiry)
class PrivateEventEnquiryAdmin(BaseEnquiryAdmin):
    list_display = BaseEnquiryAdmin.list_display + (
        "event_type",
    )
