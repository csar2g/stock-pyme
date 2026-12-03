"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include

from apps.tenants.views import TenantRegistrationView
from .views import health_check

urlpatterns = [
    path('api/health/', health_check, name='health-check'),
    path('admin/', admin.site.urls),
    path('api/tenants/register/', TenantRegistrationView.as_view(), name='tenant-register'),
    path('api/users/', include('apps.gestion_usuarios.urls')),
    path('api/inventario/', include('apps.inventario.urls')),
    path('api/movimientos/', include('apps.movimientos.urls')),
    path('api/panel/', include('apps.panel_principal.urls')),
    path('api/pedidos/', include('apps.pedidos.urls')),
    path('api/catalogo/', include('apps.catalogo.urls'))
]
