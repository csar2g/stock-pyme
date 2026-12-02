from django.urls import path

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

