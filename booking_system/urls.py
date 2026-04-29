"""booking_system URL Configuration"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls', namespace='accounts')),
    path('api/services/', include('services.urls', namespace='services')),
    path('api/bookings/', include('bookings.urls', namespace='bookings')),
    path('api/reviews/', include('reviews.urls', namespace='reviews')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
