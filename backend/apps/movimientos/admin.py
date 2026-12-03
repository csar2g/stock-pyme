from django.contrib import admin
from apps.inventario.utils import get_user_tenant
from .models import Movement


@admin.register(Movement)
class MovementAdmin(admin.ModelAdmin):
    list_display = ("created_at", "tenant", "product_name", "type", "quantity",
                    "stock_before", "stock_after", "responsible_name")
    list_filter = ("tenant", "type")
    search_fields = ("product_name", "sku", "reference")

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs if request.user.is_superuser else qs.filter(tenant=get_user_tenant(request.user))

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False
