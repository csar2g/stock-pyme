from django.db import models


class Product(models.Model):
    name = models.CharField(max_length=200)
    sku = models.CharField(max_length=50, unique=True)
    category = models.CharField(max_length=100)
    stock = models.PositiveIntegerField(default=0)
    min_stock = models.PositiveIntegerField(default=0)
    location = models.CharField(max_length=100, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ["name"]

    @property
    def status(self):
        if self.stock == 0:
            return "agotado"
        if self.stock <= self.min_stock:
            return "bajo"
        return "disponible"

    def __str__(self):
        return f"{self.name} ({self.sku})"
