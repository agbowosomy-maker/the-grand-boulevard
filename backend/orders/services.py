from rest_framework.exceptions import ValidationError

from .models import Order, OrderStatusHistory


ALLOWED_TRANSITIONS = {
    Order.Status.PENDING: {
        Order.Status.CONFIRMED,
        Order.Status.CANCELLED,
    },
    Order.Status.CONFIRMED: {
        Order.Status.PREPARING,
        Order.Status.CANCELLED,
    },
    Order.Status.PREPARING: {
        Order.Status.READY_FOR_PICKUP,
        Order.Status.OUT_FOR_DELIVERY,
    },
    Order.Status.READY_FOR_PICKUP: {
        Order.Status.DELIVERED,
    },
    Order.Status.OUT_FOR_DELIVERY: {
        Order.Status.DELIVERED,
    },
    Order.Status.DELIVERED: set(),
    Order.Status.CANCELLED: set(),
}


def update_order_status(order, new_status, changed_by=None):

    valid_statuses = {
        value for value, label in Order.Status.choices
    }

    if new_status not in valid_statuses:
        raise ValidationError({
            "status": "Invalid order status."
        })

    allowed = ALLOWED_TRANSITIONS.get(order.status, set())

    if new_status not in allowed:
        raise ValidationError({
            "status": (
                f"An order cannot move from "
                f"{order.status} to {new_status}."
            )
        })

    if (
        new_status == Order.Status.READY_FOR_PICKUP
        and order.fulfilment_method
        != Order.FulfilmentMethod.PICKUP
    ):
        raise ValidationError({
            "status": (
                "Only pickup orders can be marked ready for pickup."
            )
        })

    if (
        new_status == Order.Status.OUT_FOR_DELIVERY
        and order.fulfilment_method
        != Order.FulfilmentMethod.DELIVERY
    ):
        raise ValidationError({
            "status": (
                "Only delivery orders can be marked out for delivery."
            )
        })

    previous_status = order.status
    order.status = new_status
    order.save(update_fields=["status", "updated_at"])

    OrderStatusHistory.objects.create(
        order=order,
        previous_status=previous_status,
        new_status=new_status,
        changed_by=changed_by,
        note=f"Order status changed to {new_status.replace('_', ' ')}.",
    )

    return order
