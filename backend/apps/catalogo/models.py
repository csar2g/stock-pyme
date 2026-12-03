from django.db import models
from django.db.models.functions import Lower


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
