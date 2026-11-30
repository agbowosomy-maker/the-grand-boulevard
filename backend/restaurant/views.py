from django.utils import timezone
from rest_framework.generics import ListAPIView
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from .models import (
    RestaurantInformation,
    GalleryImage,
    Testimonial,
    SeasonalSpecial,
)

from .serializers import (
    RestaurantInformationSerializer,
    GalleryImageSerializer,
    TestimonialSerializer,
    SeasonalSpecialSerializer,
)


class HomepageView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        today = timezone.localdate()

        information = RestaurantInformation.objects.first()

        gallery = GalleryImage.objects.filter(
            is_active=True
        )[:8]

        testimonials = Testimonial.objects.filter(
            is_approved=True
        )[:6]

        specials = SeasonalSpecial.objects.filter(
            is_active=True,
            start_date__lte=today,
            end_date__gte=today,
        )

        return Response({
            "restaurant": (
                RestaurantInformationSerializer(information).data
                if information else None
            ),
            "gallery": GalleryImageSerializer(
                gallery, many=True
            ).data,
            "testimonials": TestimonialSerializer(
                testimonials, many=True
            ).data,
            "seasonal_specials": SeasonalSpecialSerializer(
                specials, many=True
            ).data,
        })