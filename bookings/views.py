from rest_framework import viewsets, filters, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction

from .models import Booking
from .serializers import BookingSerializer, BookingStatusSerializer
from accounts.permissions import IsOwnerOrAdmin, IsAdminUser


class BookingViewSet(viewsets.ModelViewSet):
    """
    /api/bookings/

    Role-based queryset:
      - admin    → all bookings
      - provider → bookings for their services
      - customer → only their own bookings

    Custom actions:
      PATCH /<id>/update_status/ — provider or admin changes status
      PATCH /<id>/cancel/        — owner or admin cancels a booking
    """

    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['booking_date', 'booking_time', 'created_at', 'status']
    ordering = ['-created_at']

    # ── Queryset ────────────────────────────────────────────────────────────

    def get_queryset(self):
        user = self.request.user

        if user.is_admin_user:
            qs = Booking.objects.select_related('user', 'service__category', 'service__provider').all()
        elif user.is_provider:
            qs = Booking.objects.select_related('user', 'service__category', 'service__provider').filter(
                service__provider=user
            )
        else:
            # Customer — only own bookings
            qs = Booking.objects.select_related('user', 'service__category', 'service__provider').filter(
                user=user
            )

        # Optional filters via query params
        status_param = self.request.query_params.get('status')
        if status_param:
            qs = qs.filter(status=status_param)

        date_param = self.request.query_params.get('date')
        if date_param:
            qs = qs.filter(booking_date=date_param)

        service_param = self.request.query_params.get('service')
        if service_param:
            qs = qs.filter(service_id=service_param)

        return qs

    # ── Permissions ─────────────────────────────────────────────────────────

    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        return [IsAuthenticated()]

    # ── Standard actions ────────────────────────────────────────────────────

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        """
        Create a booking (atomic — prevents race conditions in double-booking check).
        Only customers can create bookings.
        """
        if request.user.is_provider and not request.user.is_admin_user:
            return Response(
                {'detail': 'Service providers cannot create bookings. Switch to a customer account.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        return super().create(request, *args, **kwargs)

    # ── Custom actions ───────────────────────────────────────────────────────

    @action(detail=True, methods=['patch'], url_path='update-status')
    def update_status(self, request, pk=None):
        """
        PATCH /api/bookings/<id>/update-status/

        Providers confirm / complete bookings for their own services.
        Admins can change any booking's status.
        Valid transitions:
          pending  → confirmed | cancelled
          confirmed → completed | cancelled
          completed → (terminal)
          cancelled → (terminal)
        """
        booking = self.get_object()
        user = request.user

        if not (user.is_admin_user or booking.service.provider == user):
            return Response(
                {'detail': 'Only the service provider or an admin can update booking status.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = BookingStatusSerializer(booking, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(
            {
                'detail': 'Booking status updated.',
                'booking': serializer.data,
            }
        )

    @action(detail=True, methods=['patch'])
    def cancel(self, request, pk=None):
        """
        PATCH /api/bookings/<id>/cancel/

        Customers cancel their own bookings (pending or confirmed only).
        Admins can cancel any booking.
        """
        booking = self.get_object()

        if booking.user != request.user and not request.user.is_admin_user:
            return Response(
                {'detail': 'You can only cancel your own bookings.'},
                status=status.HTTP_403_FORBIDDEN,
            )

        if booking.status == 'cancelled':
            return Response(
                {'detail': 'Booking is already cancelled.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if booking.status == 'completed':
            return Response(
                {'detail': 'Cannot cancel a completed booking.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        booking.status = 'cancelled'
        booking.save(update_fields=['status', 'updated_at'])
        return Response({'detail': 'Booking cancelled successfully.'})

    @action(detail=False, methods=['get'], url_path='my-bookings')
    def my_bookings(self, request):
        """
        GET /api/bookings/my-bookings/
        Shortcut — returns only the current user's own bookings regardless of role.
        """
        qs = Booking.objects.select_related('service').filter(user=request.user).order_by('-created_at')
        serializer = BookingSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)
