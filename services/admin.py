from django.contrib import admin
from .models import Category, Service, ServiceTimeSlot


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'created_at']
    search_fields = ['name']


@admin.register(ServiceTimeSlot)
class ServiceTimeSlotAdmin(admin.ModelAdmin):
    list_display = ['service', 'label', 'day_of_week', 'start_time', 'end_time', 'is_active']
    list_filter = ['is_active', 'day_of_week', 'service']
    search_fields = ['service__name', 'label']


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ['name', 'provider', 'category', 'price', 'is_available', 'created_at']
    list_filter = ['is_available', 'category']
    search_fields = ['name', 'provider__username', 'category__name']
    ordering = ['-created_at']
