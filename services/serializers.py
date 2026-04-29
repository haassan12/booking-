from rest_framework import serializers
from .models import Category, Service, ServiceTimeSlot
from accounts.serializers import UserListSerializer
from accounts.serializers import UserListSerializer


class CategorySerializer(serializers.ModelSerializer):
    service_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'icon', 'service_count', 'created_at']

    def get_service_count(self, obj):
        return obj.services.filter(is_available=True).count()


class ServiceTimeSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceTimeSlot
        fields = ['id', 'label', 'day_of_week', 'start_time', 'end_time', 'is_active']


class ServiceSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        source='category',
        write_only=True,
    )
    provider = UserListSerializer(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    total_bookings = serializers.IntegerField(read_only=True)
    time_slots = ServiceTimeSlotSerializer(source='active_time_slots', many=True, read_only=True)

    class Meta:
        model = Service
        fields = [
            'id', 'name', 'description', 'price', 'category', 'category_id',
            'provider', 'image', 'is_available', 'duration_minutes',
            'location', 'average_rating', 'total_bookings', 'time_slots',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['provider', 'created_at', 'updated_at']

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError("Price must be greater than zero.")
        return value


class ServiceListSerializer(serializers.ModelSerializer):
    """Compact serializer for list views and nested use."""

    category_name = serializers.CharField(source='category.name', read_only=True)
    provider_name = serializers.CharField(source='provider.username', read_only=True)
    average_rating = serializers.FloatField(read_only=True)

    class Meta:
        model = Service
        fields = [
            'id', 'name', 'price', 'category_name', 'provider_name',
            'image', 'is_available', 'duration_minutes', 'average_rating',
        ]


class RecommendedServiceSerializer(serializers.ModelSerializer):
    """
    Serializer for the /api/services/recommendations/ endpoint.
    Exposes rank, the sort metric value, and all relevant service details.
    """

    rank = serializers.SerializerMethodField()
    avg_rating = serializers.FloatField(read_only=True)          # annotated in the view
    booking_count = serializers.IntegerField(read_only=True)     # annotated in the view
    category_name = serializers.CharField(source='category.name', read_only=True, default='—')
    provider_name = serializers.CharField(source='provider.username', read_only=True)

    class Meta:
        model = Service
        fields = [
            'rank',
            'id',
            'name',
            'description',
            'price',
            'category_name',
            'provider_name',
            'image',
            'is_available',
            'duration_minutes',
            'location',
            'avg_rating',
            'booking_count',
        ]

    def get_rank(self, obj):
        """Position in the returned list (1-indexed)."""
        results = self.context.get('results', [])
        try:
            return list(results).index(obj) + 1
        except ValueError:
            return None
