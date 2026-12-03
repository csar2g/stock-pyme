from django.db import models
from django.db.models.functions import Lower

class Product(models.Model):
    tenant = models.ForeignKey(
        "tenants.Tenant",
        on_delete=models.CASCADE,
        related_name="products",
        null=True,
    )
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=50)
    category = models.CharField(max_length=100)
    stock = models.PositiveIntegerField(default=0)
    min_stock = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=100, blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2, default=0)   
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]
        constraints = [
            # el SKU ya no es único global, sino único por tenant
            models.UniqueConstraint(fields=["tenant", "sku"], name="unique_sku_per_tenant"),
        ]

    @property
    def status(self):
        if self.stock == 0:
            return "agotado"
        if self.stock <= self.min_stock:
            return "bajo"
        return "disponible"

    def __str__(self):
        return f"{self.name} ({self.sku})"

class Category(models.Model):
    tenant = models.ForeignKey("tenants.Tenant", on_delete=models.CASCADE, related_name="categories")
    name = models.CharField(max_length=100)

    class Meta:
        ordering = ["name"]
        verbose_name = "categoría"
        verbose_name_plural = "categorías"
        constraints = [
            models.UniqueConstraint(Lower("name"), "tenant", name="unique_category_per_tenant"),
        ]

    def __str__(self):
        return self.name
