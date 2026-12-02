from django.contrib import admin
from .models import Product
from .utils import get_user_tenant


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "sku", "tenant", "category", "stock", "min_stock", "location", "estado", "is_active")
    list_filter = ("tenant", "category", "is_active")
    search_fields = ("name", "sku", "category", "location")
    list_editable = ("stock", "min_stock", "is_active")
    list_per_page = 20

    @admin.display(description="Estado")
    def estado(self, obj):
        return obj.status

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(tenant=get_user_tenant(request.user))

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser:
            obj.tenant = get_user_tenant(request.user)
        super().save_model(request, obj, form, change)

    def get_exclude(self, request, obj=None):
        return None if request.user.is_superuser else ("tenant",)
