from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    UserListCreateView,
    AcceptInvitationView,
    UpdateUserRoleView,
)


urlpatterns = [

    # Autenticación
    path(
        'login/',
        LoginView.as_view(),
        name='login'
    ),

    path(
        'token/refresh/',
        TokenRefreshView.as_view(),
        name='token-refresh'
    ),

    # Usuarios
    path(
        '',
        UserListCreateView.as_view(),
        name='user-list-create'
    ),

    path(
        'accept-invitation/',
        AcceptInvitationView.as_view(),
        name='accept-invitation'
    ),

    path(
        '<int:user_id>/role/',
        UpdateUserRoleView.as_view(),
        name='update-user-role'
    ),

]

