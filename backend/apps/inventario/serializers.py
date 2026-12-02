from rest_framework import serializers
from .models import Product
from .utils import get_user_tenant


class ProductSerializer(serializers.ModelSerializer):
    status = serializers.CharField(read_only=True)

    class Meta:
        model = Product
        fields = ["id", "name", "sku", "category", "stock", "min_stock", "location", "status", "price"]

    def validate_sku(self, value):
        tenant = get_user_tenant(self.context["request"].user)
        qs = Product.objects.filter(tenant=tenant, sku=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Ya existe un producto con ese código.")
        return value
