from rest_framework.routers import DefaultRouter

from .views import (
    CategoryViewSet,
    CuisineViewSet,
    FoodItemViewSet,
)

router = DefaultRouter()

router.register(
    "categories",
    CategoryViewSet,
    basename="category"
)

router.register(
    "cuisines",
    CuisineViewSet,
    basename="cuisine"
)

router.register(
    "foods",
    FoodItemViewSet,
    basename="food"
)

urlpatterns = router.urls