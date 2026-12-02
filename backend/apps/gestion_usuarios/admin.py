
from django.contrib import admin
from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'tenant',
        'role',
        'status',
    )

    list_filter = (
        'tenant',
        'role',
        'status',
    )

    search_fields = (
        'user__username',
        'user__email',
        'tenant__name',
    )

    autocomplete_fields = ('user', 'tenant')

    list_select_related = ('user', 'tenant')

