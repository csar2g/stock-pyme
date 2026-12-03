from django.contrib import admin

from apps.inventario.utils import get_user_tenant
from .models import Category


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "tenant")
    list_filter = ("tenant",)
    search_fields = ("name",)

    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs if request.user.is_superuser else qs.filter(tenant=get_user_tenant(request.user))

    def save_model(self, request, obj, form, change):
        if not request.user.is_superuser:
            obj.tenant = get_user_tenant(request.user)
        super().save_model(request, obj, form, change)

    def get_exclude(self, request, obj=None):
        return None if request.user.is_superuser else ("tenant",)
