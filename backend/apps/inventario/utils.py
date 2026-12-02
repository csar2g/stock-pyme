def get_user_tenant(user):
    profile = getattr(user, "profile", None)
    return getattr(profile, "tenant", None)
