from rest_framework.routers import DefaultRouter
from .views import ProductViewSet
from .catalog_views import CatalogProductViewSet, CategoryViewSet

router = DefaultRouter()
router.register("products", ProductViewSet, basename="product")
router.register("catalog/products", CatalogProductViewSet, basename="catalog-product")
router.register("catalog/categories", CategoryViewSet, basename="catalog-category")
urlpatterns = router.urls
