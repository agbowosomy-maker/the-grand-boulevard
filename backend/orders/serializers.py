from decimal import Decimal

from django.conf import settings
from django.db import transaction
from rest_framework import serializers

from menu.models import FoodItem
from .models import Order, OrderItem, OrderStatusHistory


class CheckoutItemSerializer(serializers.Serializer):

    food_id = serializers.IntegerField(min_value=1)

    quantity = serializers.IntegerField(
        min_value=1,
        max_value=99,
    )


class CheckoutSerializer(serializers.Serializer):

    items = CheckoutItemSerializer(
        many=True,
        allow_empty=False,
    )

    customer_name = serializers.CharField(max_length=150)
    customer_email = serializers.EmailField()
    customer_phone = serializers.CharField(max_length=30)

    fulfilment_method = serializers.ChoiceField(
        choices=Order.FulfilmentMethod.choices,
    )

    delivery_address = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    delivery_city = serializers.CharField(
        max_length=100,
        required=False,
        allow_blank=True,
    )

    delivery_instructions = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    payment_method = serializers.ChoiceField(
        choices=Order.PaymentMethod.choices,
    )

    customer_notes = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    def validate_items(self, items):
        food_ids = [item["food_id"] for item in items]

        if len(food_ids) != len(set(food_ids)):
            raise serializers.ValidationError(
                "A food item must not appear more than once. "
                "Use its quantity field instead."
            )

        return items

    def validate(self, attrs):
        fulfilment = attrs["fulfilment_method"]
        payment = attrs["payment_method"]

        if fulfilment == Order.FulfilmentMethod.DELIVERY:
            if payment != Order.PaymentMethod.CASH_ON_DELIVERY:
                raise serializers.ValidationError({
                    "payment_method":
                        "Home delivery requires cash on delivery."
                })

            if not attrs.get("delivery_address", "").strip():
                raise serializers.ValidationError({
                    "delivery_address":
                        "A delivery address is required."
                })

            if not attrs.get("delivery_city", "").strip():
                raise serializers.ValidationError({
                    "delivery_city":
                        "A delivery city is required."
                })

        elif fulfilment == Order.FulfilmentMethod.PICKUP:
            if payment != Order.PaymentMethod.CASH_ON_PICKUP:
                raise serializers.ValidationError({
                    "payment_method":
                        "Pickup orders require cash on pickup."
                })

            attrs["delivery_address"] = ""
            attrs["delivery_city"] = ""
            attrs["delivery_instructions"] = ""

        return attrs

    @transaction.atomic
    def create(self, validated_data):

        user = self.context["request"].user

        submitted_items = validated_data.pop("items")

        food_ids = [
            item["food_id"]
            for item in submitted_items
        ]

        foods = list(
            FoodItem.objects
            .select_for_update()
            .filter(id__in=food_ids)
        )

        food_by_id = {
            food.id: food
            for food in foods
        }

        if len(food_by_id) != len(food_ids):
            raise serializers.ValidationError({
                "items": "One or more selected meals no longer exist."
            })

        subtotal = Decimal("0.00")
        prepared_items = []

        for submitted_item in submitted_items:

            food = food_by_id[submitted_item["food_id"]]
            quantity = submitted_item["quantity"]

            if not food.is_active or not food.is_available:
                raise serializers.ValidationError({
                    "items": (
                        f"{food.name} is currently unavailable."
                    )
                })

            unit_price = Decimal(str(food.price))

            if unit_price < 0:
                raise serializers.ValidationError({
                    "items": "A food item has an invalid price."
                })

            line_total = unit_price * quantity
            subtotal += line_total

            prepared_items.append({
                "food": food,
                "food_name": food.name,
                "unit_price": unit_price,
                "quantity": quantity,
                "line_total": line_total,
            })

        if validated_data["fulfilment_method"] == (
            Order.FulfilmentMethod.DELIVERY
        ):
            delivery_fee = Decimal(
                str(settings.DELIVERY_FEE_NGN)
            )
        else:
            delivery_fee = Decimal("0.00")

        total_amount = subtotal + delivery_fee

        order = Order.objects.create(
            customer=user,
            subtotal=subtotal,
            delivery_fee=delivery_fee,
            total_amount=total_amount,
            **validated_data,
        )

        OrderItem.objects.bulk_create([
            OrderItem(
                order=order,
                **item,
            )
            for item in prepared_items
        ])

        OrderStatusHistory.objects.create(
            order=order,
            previous_status="",
            new_status=Order.Status.PENDING,
            changed_by=user,
            note="Order submitted successfully.",
        )

        return order


class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem
        fields = [
            "id",
            "food",
            "food_name",
            "unit_price",
            "quantity",
            "line_total",
        ]


class OrderStatusHistorySerializer(serializers.ModelSerializer):

    changed_by_name = serializers.SerializerMethodField()

    class Meta:
        model = OrderStatusHistory
        fields = [
            "previous_status",
            "new_status",
            "changed_by_name",
            "note",
            "created_at",
        ]

    def get_changed_by_name(self, obj):
        if not obj.changed_by:
            return "System"
        if obj.changed_by.is_staff:
            return obj.changed_by.get_full_name() or "Restaurant team"
        return "Customer"


class OrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Order
        fields = [
            "id",
            "reference",
            "customer_name",
            "customer_email",
            "customer_phone",
            "fulfilment_method",
            "delivery_address",
            "delivery_city",
            "delivery_instructions",
            "payment_method",
            "payment_status",
            "subtotal",
            "delivery_fee",
            "total_amount",
            "status",
            "customer_notes",
            "items",
            "status_history",
            "created_at",
        ]
        read_only_fields = fields


class AdminOrderStatusSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices=Order.Status.choices,
    )
