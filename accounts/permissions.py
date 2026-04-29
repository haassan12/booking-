from rest_framework import permissions


class IsAdminUser(permissions.BasePermission):
    """Allow access only to admin-role users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_admin_user)


class IsProviderUser(permissions.BasePermission):
    """Allow access only to provider-role users."""

    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_provider)


class IsOwnerOrAdmin(permissions.BasePermission):
    """Allow access if user owns the object or is an admin."""

    def has_object_permission(self, request, view, obj):
        if request.user.is_admin_user:
            return True
        # Support both User objects, objects with a 'user' FK, or 'provider' FK
        owner = getattr(obj, 'user', getattr(obj, 'provider', obj))
        return owner == request.user


class IsProviderOrAdmin(permissions.BasePermission):
    """Allow write access to providers or admins; read access to all authenticated."""

    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_provider or request.user.is_admin_user
