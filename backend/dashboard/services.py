from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db.models import (
    Count,
    Sum,
    Avg,
    F,
    Q,
    DecimalField,
    ExpressionWrapper,
)
from django.db.models.functions import TruncDate
from django.utils import timezone

from orders.models import Order, OrderItem
from menu.models import FoodItem
from reservations.models import Reservation
from enquiries.models import CateringEnquiry, PrivateEventEnquiry


User = get_user_model()


def get_date_range(days=30):
    """
    Return a date range ending today.

    The default dashboard period is the last 30 days.
    """
    today = timezone.localdate()
    start_date = today - timedelta(days=days - 1)

    return start_date, today


def get_dashboard_overview():
    """
    Return the main dashboard totals.
    """

    today = timezone.localdate()
    start_date, end_date = get_date_range(30)

    total_orders = Order.objects.count()

    total_customers = User.objects.filter(
        role="customer"
    ).count()

    total_food_items = FoodItem.objects.count()

    active_food_items = FoodItem.objects.filter(
        is_active=True
    ).count()

    total_reservations = Reservation.objects.count()

    pending_orders = Order.objects.filter(
        status="pending"
    ).count()

    completed_orders = Order.objects.filter(
        status="delivered"
    ).count()

    today_orders = Order.objects.filter(
        created_at__date=today
    ).count()

    period_orders = Order.objects.filter(
        created_at__date__range=(start_date, end_date)
    ).count()

    catering_enquiries = CateringEnquiry.objects.count()

    private_event_enquiries = PrivateEventEnquiry.objects.count()

    return {
        "total_orders": total_orders,
        "total_customers": total_customers,
        "total_food_items": total_food_items,
        "active_food_items": active_food_items,
        "total_reservations": total_reservations,
        "pending_orders": pending_orders,
        "completed_orders": completed_orders,
        "today_orders": today_orders,
        "period_orders": period_orders,
        "catering_enquiries": catering_enquiries,
        "private_event_enquiries": private_event_enquiries,
    }


def get_order_status_breakdown():
    """
    Count orders grouped by their actual status.
    """

    results = (
        Order.objects
        .values("status")
        .annotate(total=Count("id"))
        .order_by("status")
    )

    return list(results)


def get_reservation_status_breakdown():
    """
    Count reservations grouped by status.
    """

    results = (
        Reservation.objects
        .values("status")
        .annotate(total=Count("id"))
        .order_by("status")
    )

    return list(results)


def get_revenue_summary(start_date, end_date):
    """
    Calculate revenue from delivered and paid orders.

    This implementation assumes:
    - total_amount is the final order amount.
    - payment_status uses 'paid' for completed payments.
    - delivered orders are the recognised revenue basis.
    """

    revenue_orders = Order.objects.filter(
        status="delivered",
        payment_status="paid",
        created_at__date__range=(start_date, end_date),
    )

    total_revenue = revenue_orders.aggregate(
        total=Sum("total_amount")
    )["total"] or 0

    total_revenue_orders = revenue_orders.count()

    average_order_value = (
        total_revenue / total_revenue_orders
        if total_revenue_orders
        else 0
    )

    return {
        "total_revenue": total_revenue,
        "revenue_orders": total_revenue_orders,
        "average_order_value": average_order_value,
    }


def get_revenue_trend(start_date, end_date):
    """
    Calculate daily revenue for the selected date range.
    """

    results = (
        Order.objects
        .filter(
            status="delivered",
            payment_status="paid",
            created_at__date__range=(start_date, end_date),
        )
        .annotate(day=TruncDate("created_at"))
        .values("day")
        .annotate(revenue=Sum("total_amount"))
        .order_by("day")
    )

    revenue_by_day = {
        item["day"].isoformat(): item["revenue"]
        for item in results
    }

    output = []
    current = start_date

    while current <= end_date:
        date_key = current.isoformat()

        output.append({
            "date": date_key,
            "revenue": revenue_by_day.get(date_key, 0),
        })

        current += timedelta(days=1)

    return output


def get_popular_food_items(start_date, end_date, limit=5):
    """
    Rank food items by the number of units ordered.

    Only delivered orders are included.
    """

    quantity_expression = ExpressionWrapper(
        F("quantity"),
        output_field=DecimalField(
            max_digits=12,
            decimal_places=2,
        ),
    )

    results = (
        OrderItem.objects
        .filter(
            order__status="delivered",
            order__created_at__date__range=(start_date, end_date),
        )
        .values(
            "food_id",
            "food__name",
        )
        .annotate(
            units_sold=Sum(quantity_expression),
            order_lines=Count("id"),
            revenue=Sum(
                ExpressionWrapper(
                    F("quantity") * F("unit_price"),
                    output_field=DecimalField(
                        max_digits=14,
                        decimal_places=2,
                    ),
                )
            ),
        )
        .order_by("-units_sold")[:limit]
    )

    # Map the query results to a clean API response format
    return [
        {
            "food_item_id": item["food_id"],
            "name": item["food__name"],
            "units_sold": item["units_sold"],
            "order_lines": item["order_lines"],
            "revenue": item["revenue"],
        }
        for item in results
    ]


def get_recent_orders(limit=8):
    """
    Return the latest orders.
    """

    orders = (
        Order.objects
        .select_related("customer")
        .order_by("-created_at")[:limit]
    )

    return [
        {
            "id": order.pk,
            "reference": order.reference,
            "customer": str(order.customer),
            "status": order.status,
            "total_amount": order.total_amount,
            "created_at": order.created_at,
        }
        for order in orders
    ]


def get_recent_reservations(limit=8):
    """
    Return the latest reservations.
    """

    reservations = (
        Reservation.objects
        .order_by("-created_at")[:limit]
    )

    return [
        {
            "id": reservation.pk,
            "customer": str(reservation.customer),
            "date": reservation.reservation_date,
            "status": reservation.status,
            "guest_count": reservation.guest_count,
            "created_at": reservation.created_at,
        }
        for reservation in reservations
    ]


def get_enquiry_summary():
    """
    Return separate catering and private-event enquiry summaries.
    """

    active_statuses = [
        "submitted",
        "reviewing",
        "awaiting_customer",
        "quoted",
    ]

    return {
        "catering": {
            "total": CateringEnquiry.objects.count(),
            "active": CateringEnquiry.objects.filter(
                status__in=active_statuses
            ).count(),
        },
        "private_events": {
            "total": PrivateEventEnquiry.objects.count(),
            "active": PrivateEventEnquiry.objects.filter(
                status__in=active_statuses
            ).count(),
        },
    }