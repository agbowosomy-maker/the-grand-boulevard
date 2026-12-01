
from rest_framework import serializers

from .models import CateringEnquiry, PrivateEventEnquiry
from .services import validate_event_date, validate_status_transition


class BaseCustomerEnquirySerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        fields = [
            "id",
            "contact_name",
            "contact_email",
            "contact_phone",
            "event_date",
            "event_time",
            "guest_count",
            "venue_preference",
            "venue_address",
            "budget_amount",
            "budget_currency",
            "additional_details",
            "status",
            "status_display",
            "customer_response",
            "quoted_amount",
            "quoted_currency",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "status",
            "status_display",
            "customer_response",
            "quoted_amount",
            "quoted_currency",
            "created_at",
            "updated_at",
        ]

    def validate_event_date(self, value):
        validate_event_date(value)
        return value

    def validate_guest_count(self, value):
        if not 1 <= value <= 5000:
            raise serializers.ValidationError(
                "Guest count must be between 1 and 5,000."
            )
        return value

    def validate(self, attrs):
        venue = attrs.get(
            "venue_preference",
            getattr(self.instance, "venue_preference", None),
        )
        address = attrs.get(
            "venue_address",
            getattr(self.instance, "venue_address", ""),
        )

        if venue == "external" and not address:
            raise serializers.ValidationError({
                "venue_address": (
                    "Please provide the external event location."
                )
            })

        return attrs


class CateringEnquirySerializer(BaseCustomerEnquirySerializer):
    class Meta(BaseCustomerEnquirySerializer.Meta):
        model = CateringEnquiry
        fields = BaseCustomerEnquirySerializer.Meta.fields + [
            "event_type",
            "service_style",
            "menu_preferences",
            "dietary_requirements",
        ]


class PrivateEventEnquirySerializer(BaseCustomerEnquirySerializer):
    class Meta(BaseCustomerEnquirySerializer.Meta):
        model = PrivateEventEnquiry
        fields = BaseCustomerEnquirySerializer.Meta.fields + [
            "event_type",
            "event_purpose",
            "setup_preferences",
            "special_requirements",
        ]


class BaseAdminEnquirySerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    class Meta:
        fields = "__all__"
        read_only_fields = [
            "id",
            "customer",
            "created_at",
            "updated_at",
            "responded_at",
        ]

    def validate_status(self, value):
        if self.instance:
            validate_status_transition(self.instance.status, value)
        return value


class AdminCateringEnquirySerializer(BaseAdminEnquirySerializer):
    class Meta(BaseAdminEnquirySerializer.Meta):
        model = CateringEnquiry
        fields = "__all__"


class AdminPrivateEventEnquirySerializer(BaseAdminEnquirySerializer):
    class Meta(BaseAdminEnquirySerializer.Meta):
        model = PrivateEventEnquiry
        fields = "__all__"
