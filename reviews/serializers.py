from rest_framework import serializers
from .models import Review
from services.models import Service
from accounts.serializers import UserListSerializer
from services.serializers import ServiceListSerializer


class ReviewSerializer(serializers.ModelSerializer):
    """
    Review serializer.
    - Prevents duplicate reviews (one per user per service).
    - Auto-assigns the logged-in user on create.
    """

    user = UserListSerializer(read_only=True)
    service_detail = ServiceListSerializer(source='service', read_only=True)
    service_id = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.all(),
        source='service',
        write_only=True,
        help_text="ID of the service being reviewed",
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'service_id',
            'service_detail',
            'rating',
            'comment',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['user', 'created_at', 'updated_at']

    def validate_rating(self, value):
        if not (1 <= value <= 5):
            raise serializers.ValidationError("Rating must be between 1 and 5.")
        return value

    def validate(self, attrs):
        """Prevent a user from submitting more than one review per service."""
        request = self.context['request']
        service = attrs.get('service')

        # Only run on creation (not on update)
        if service and self.instance is None:
            if Review.objects.filter(user=request.user, service=service).exists():
                raise serializers.ValidationError(
                    {"service_id": "You have already submitted a review for this service."}
                )
        return attrs

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
