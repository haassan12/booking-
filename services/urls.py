from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

app_name = 'services'

router = DefaultRouter()
router.register(r'', views.ServiceViewSet, basename='service')

category_router = DefaultRouter()
category_router.register(r'', views.CategoryViewSet, basename='category')

time_slot_router = DefaultRouter()
time_slot_router.register(r'', views.ServiceTimeSlotViewSet, basename='time-slot')

urlpatterns = [
    path('recommendations/', views.RecommendationView.as_view(), name='service-recommendations'),
    path('categories/', include(category_router.urls)),
    path('time-slots/', include(time_slot_router.urls)),
    path('', include(router.urls)),
]
