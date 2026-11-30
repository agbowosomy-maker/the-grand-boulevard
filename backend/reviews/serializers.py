from django.db import transaction
from rest_framework import serializers

from orders.models import OrderItem
from .models import Review


class PublicReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    food_name = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "customer_name",
            "food_name",
            "rating",
            "comment",
            "created_at",
        ]

    def get_customer_name(self, obj):
        name = obj.customer.get_full_name().strip()

        if name:
            return name

        return "Verified customer"

    def get_food_name(self, obj):
        return obj.order_item.food_name or str(obj.order_item.food)


class MyReviewSerializer(serializers.ModelSerializer):
    food_name = serializers.SerializerMethodField()
    order_reference = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "food_name",
            "order_reference",
            "rating",
            "comment",
            "moderation_status",
            "moderation_note",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "food_name",
            "order_reference",
            "moderation_status",
            "moderation_note",
            "created_at",
            "updated_at",
        ]

    def get_food_name(self, obj):
        return obj.order_item.food_name or str(obj.order_item.food)

    def get_order_reference(self, obj):
        return str(obj.order_item.order.reference)


class ReviewCreateSerializer(serializers.ModelSerializer):
    order_item = serializers.PrimaryKeyRelatedField(
        queryset=OrderItem.objects.all()
    )

    class Meta:
        model = Review
        fields = [
            "order_item",
            "rating",
            "comment",
        ]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value

    def validate_comment(self, value):
        value = value.strip()

        if len(value) < 10:
            raise serializers.ValidationError(
                "Please write at least 10 characters."
            )

        if len(value) > 1500:
            raise serializers.ValidationError(
                "Your review cannot exceed 1500 characters."
            )

        return value

    def validate_order_item(self, order_item):
        request = self.context["request"]

        if order_item.order.customer_id != request.user.id:
            raise serializers.ValidationError(
                "You can only review meals from your own orders."
            )

        if order_item.order.status != "delivered":
            raise serializers.ValidationError(
                "You can only review meals from delivered orders."
            )

        if not order_item.food_id:
            raise serializers.ValidationError(
                "This order item cannot be reviewed."
            )

        return order_item

    def validate(self, attrs):
        order_item = attrs["order_item"]

        if Review.objects.filter(order_item=order_item).exists():
            raise serializers.ValidationError({
                "order_item": "You have already reviewed this purchase."
            })

        return attrs

    def create(self, validated_data):
        request = self.context["request"]

        with transaction.atomic():
            order_item = (
                OrderItem.objects.select_for_update()
                .select_related("order")
                .get(pk=validated_data["order_item"].pk)
            )

            if order_item.order.customer_id != request.user.id:
                raise serializers.ValidationError(
                    "You can only review your own purchases."
                )

            if order_item.order.status != "delivered":
                raise serializers.ValidationError(
                    "Only delivered orders can be reviewed."
                )

            if Review.objects.filter(order_item=order_item).exists():
                raise serializers.ValidationError({
                    "order_item": "You have already reviewed this purchase."
                })

            return Review.objects.create(
                customer=request.user,
                order_item=order_item,
                **{
                    key: value
                    for key, value in validated_data.items()
                    if key != "order_item"
                },
            )


class ReviewUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Review
        fields = [
            "rating",
            "comment",
        ]

    def validate_rating(self, value):
        if not 1 <= value <= 5:
            raise serializers.ValidationError(
                "Rating must be between 1 and 5."
            )

        return value

    def validate_comment(self, value):
        value = value.strip()

        if len(value) < 10:
            raise serializers.ValidationError(
                "Please write at least 10 characters."
            )

        return value

    def update(self, instance, validated_data):
        instance = super().update(instance, validated_data)

        # Any edit must be moderated again before public display.
        instance.moderation_status = Review.ModerationStatus.PENDING
        instance.moderated_by = None
        instance.moderation_note = ""
        instance.moderated_at = None

        instance.save(
            update_fields=[
                "rating",
                "comment",
                "moderation_status",
                "moderated_by",
                "moderation_note",
                "moderated_at",
                "updated_at",
            ]
        )

        return instance


class AdminReviewSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    food_name = serializers.SerializerMethodField()
    order_reference = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "customer",
            "customer_name",
            "food_name",
            "order_item",
            "order_reference",
            "rating",
            "comment",
            "moderation_status",
            "moderated_by",
            "moderation_note",
            "moderated_at",
            "created_at",
        ]
        read_only_fields = fields

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.email

    def get_food_name(self, obj):
        return obj.order_item.food_name or str(obj.order_item.food)

    def get_order_reference(self, obj):
        return str(obj.order_item.order.reference)


class ReviewModerationSerializer(serializers.Serializer):
    moderation_status = serializers.ChoiceField(
        choices=[
            Review.ModerationStatus.APPROVED,
            Review.ModerationStatus.REJECTED,
        ]
    )

    moderation_note = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=500,
    )
