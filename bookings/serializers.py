from rest_framework import serializers
from django.utils import timezone
from .models import Booking
from services.models import Service
from services.serializers import ServiceListSerializer
from accounts.serializers import UserListSerializer


class BookingSerializer(serializers.ModelSerializer):
    """
    Full booking serializer.
    - Reads: nested user + service details
    - Writes: service_id field (write-only)
    - Validates: no past dates, no double bookings
    """

    user = UserListSerializer(read_only=True)
    service_detail = ServiceListSerializer(source='service', read_only=True)
    service_id = serializers.PrimaryKeyRelatedField(
        queryset=Service.objects.filter(is_available=True),
        source='service',
        write_only=True,
        help_text="ID of an available service",
    )

    class Meta:
        model = Booking
        fields = [
            'id',
            'user',
            'service_id',
            'service_detail',
            'booking_date',
            'booking_time',
            'status',
            'notes',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['user', 'status', 'created_at', 'updated_at']

    # ── Field-level validators ──────────────────────────────────────────────

    def validate_booking_date(self, value):
        """Reject past dates."""
        if value < timezone.now().date():
            raise serializers.ValidationError("Booking date cannot be in the past.")
        return value

    # ── Object-level validator ──────────────────────────────────────────────

    def validate(self, attrs):
        """
        Prevent double-booking:
        A service cannot have two non-cancelled bookings at the same date + time.
        On update, exclude the current instance from the check.
        """
        service = attrs.get('service', getattr(self.instance, 'service', None))
        booking_date = attrs.get('booking_date', getattr(self.instance, 'booking_date', None))
        booking_time = attrs.get('booking_time', getattr(self.instance, 'booking_time', None))

        if service and booking_date and booking_time:
            qs = Booking.objects.filter(
                service=service,
                booking_date=booking_date,
                booking_time=booking_time,
            ).exclude(status='cancelled')

            # On update, exclude self
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)

            if qs.exists():
                raise serializers.ValidationError(
                    {
                        'booking_time': (
                            f"This service is already booked on {booking_date} "
                            f"at {booking_time}. Please choose a different time slot."
                        )
                    }
                )

        return attrs

    # ── Create ─────────────────────────────────────────────────────────────

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class BookingStatusSerializer(serializers.ModelSerializer):
    """Slim serializer — providers/admins update status only."""

    ALLOWED_TRANSITIONS = {
        'pending':   ['confirmed', 'cancelled'],
        'confirmed': ['completed', 'cancelled'],
        'completed': [],
        'cancelled': [],
    }

    class Meta:
        model = Booking
        fields = ['id', 'status']

    def validate_status(self, value):
        """Enforce valid status state-machine transitions."""
        if self.instance:
            current = self.instance.status
            allowed = self.ALLOWED_TRANSITIONS.get(current, [])
            if value not in allowed:
                raise serializers.ValidationError(
                    f"Cannot transition from '{current}' to '{value}'. "
                    f"Allowed: {allowed or 'none (terminal state)'}."
                )
        return value
