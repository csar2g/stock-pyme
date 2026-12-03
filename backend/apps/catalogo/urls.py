from rest_framework.routers import DefaultRouter
from .views import CatalogProductViewSet, CategoryViewSet

router = DefaultRouter()
router.register("products", CatalogProductViewSet, basename="catalog-product")
router.register("categories", CategoryViewSet, basename="catalog-category")
urlpatterns = router.urls
