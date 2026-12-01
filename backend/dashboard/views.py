
from datetime import timedelta

from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import ValidationError

from accounts.permissions import IsAdministrator

from .services import (
    get_dashboard_overview,
    get_order_status_breakdown,
    get_reservation_status_breakdown,
    get_revenue_summary,
    get_revenue_trend,
    get_popular_food_items,
    get_recent_orders,
    get_recent_reservations,
    get_enquiry_summary,
)


class AdminDashboardView(APIView):
    permission_classes = [
        permissions.IsAuthenticated,
        IsAdministrator,
    ]

    def get(self, request):
        today = timezone.localdate()

        days_value = request.query_params.get("days", "30")

        try:
            days = int(days_value)
        except (TypeError, ValueError):
            raise ValidationError({
                "days": "Enter a valid number of days."
            })

        if days not in (7, 30, 90, 365):
            raise ValidationError({
                "days": "Choose 7, 30, 90 or 365 days."
            })

        end_date = today
        start_date = today - timedelta(days=days - 1)

        return Response({
            "overview": get_dashboard_overview(),
            "revenue": get_revenue_summary(
                start_date,
                end_date,
            ),
            "revenue_trend": get_revenue_trend(
                start_date,
                end_date,
            ),
            "order_statuses": get_order_status_breakdown(),
            "reservation_statuses": (
                get_reservation_status_breakdown()
            ),
            "popular_food_items": get_popular_food_items(
                start_date,
                end_date,
            ),
            "recent_orders": get_recent_orders(),
            "recent_reservations": get_recent_reservations(),
            "enquiries": get_enquiry_summary(),
            "period": {
                "days": days,
                "start_date": start_date,
                "end_date": end_date,
            },
        }, status=status.HTTP_200_OK)
