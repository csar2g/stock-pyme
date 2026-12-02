from rest_framework.permissions import BasePermission


class IsBusinessAdmin(BasePermission):

    message = 'No tienes permisos para administrar los usuarios del negocio.'

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        try:
            profile = request.user.profile

            return (
                profile.status == 'activo'
                and profile.role in [
                    'propietario',
                    'administrador'
                ]
            )

        except Exception:
            return False

