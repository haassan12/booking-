from rest_framework import viewsets, filters, status
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from django.db.models import Avg, Count, Q

from .models import Category, Service
from .serializers import (
    CategorySerializer,
    ServiceSerializer,
    ServiceListSerializer,
    RecommendedServiceSerializer,
    ServiceTimeSlotSerializer,
)
from accounts.permissions import IsAdminUser, IsProviderOrAdmin, IsOwnerOrAdmin

TOP_N = 5  # Number of recommendations to return


class RecommendationView(APIView):
    """
    GET /api/services/recommendations/

    Returns the top 5 available services sorted by:
      - ?sort_by=rating   (default) → highest average review rating
      - ?sort_by=bookings           → highest number of confirmed/completed bookings

    Both metrics are annotated at the database level for efficiency.
    Only available services (is_available=True) are considered.
    """

    permission_classes = [AllowAny]

    SORT_OPTIONS = ('rating', 'bookings')

    def get(self, request):
        sort_by = request.query_params.get('sort_by', 'rating').lower()

        if sort_by not in self.SORT_OPTIONS:
            return Response(
                {
                    'error': f"Invalid sort_by value '{sort_by}'. "
                             f"Choose from: {', '.join(self.SORT_OPTIONS)}."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        # ── Annotate ──────────────────────────────────────────────────────────
        qs = (
            Service.objects
            .filter(is_available=True)
            .select_related('category', 'provider')
            .annotate(
                avg_rating=Avg('reviews__rating'),
                booking_count=Count(
                    'bookings',
                    filter=Q(bookings__status__in=['confirmed', 'completed']),
                ),
            )
        )

        if request.user.is_authenticated and getattr(request.user, 'role', '') == 'provider':
            qs = qs.filter(provider=request.user)

        # ── Sort ─────────────────────────────────────────────────────────────
        if sort_by == 'rating':
            # Services with no reviews are pushed to the bottom (nulls last)
            qs = qs.order_by('-avg_rating', '-booking_count')
        else:  # bookings
            qs = qs.order_by('-booking_count', '-avg_rating')

        top_services = list(qs[:TOP_N])

        # ── Serialize ─────────────────────────────────────────────────────────
        serializer = RecommendedServiceSerializer(
            top_services,
            many=True,
            context={'request': request, 'results': top_services},
        )

        return Response(
            {
                'sort_by': sort_by,
                'count': len(top_services),
                'results': serializer.data,
            }
        )


class CategoryViewSet(viewsets.ModelViewSet):
    """
    GET  /api/categories/          — list (public)
    GET  /api/categories/<id>/     — retrieve (public)
    POST /api/categories/          — create (admin only)
    PUT/PATCH /api/categories/<id>/— update (admin only)
    DELETE /api/categories/<id>/   — delete (admin only)
    """

    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated(), IsAdminUser()]


class ServiceViewSet(viewsets.ModelViewSet):
    """
    GET  /api/services/             — list (public, supports ?search=, ?category=, ?available=)
    GET  /api/services/<id>/        — retrieve (public)
    POST /api/services/             — create (provider or admin)
    PUT/PATCH /api/services/<id>/   — update (service owner or admin)
    DELETE /api/services/<id>/      — delete (service owner or admin)
    GET  /api/services/my-services/ — list own services (provider)
    """

    queryset = Service.objects.select_related('category', 'provider').all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'category__name', 'provider__username', 'location']
    ordering_fields = ['price', 'created_at', 'name', 'duration_minutes']
    ordering = ['-created_at']

    def get_serializer_class(self):
        if self.action == 'list':
            return ServiceListSerializer
        return ServiceSerializer

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        if self.action == 'create':
            return [IsAuthenticated(), IsProviderOrAdmin()]
        return [IsAuthenticated(), IsOwnerOrAdmin()]

    def get_queryset(self):
        qs = super().get_queryset()

        # Filter by category ID
        category_id = self.request.query_params.get('category')
        if category_id:
            qs = qs.filter(category_id=category_id)

        # Filter by availability (default: show all)
        available = self.request.query_params.get('available')
        if available is not None:
            qs = qs.filter(is_available=available.lower() == 'true')

        # Filter by price range
        min_price = self.request.query_params.get('min_price')
        if min_price:
            qs = qs.filter(price__gte=min_price)

        max_price = self.request.query_params.get('max_price')
        if max_price:
            qs = qs.filter(price__lte=max_price)

        # Filter by provider
        provider_id = self.request.query_params.get('provider')
        if provider_id:
            qs = qs.filter(provider_id=provider_id)

        if self.request.user.is_authenticated and getattr(self.request.user, 'role', '') == 'provider':
            qs = qs.filter(provider=self.request.user)

        return qs

    def perform_create(self, serializer):
        """Auto-assign provider from the logged-in user."""
        serializer.save(provider=self.request.user)

    # ── Custom action ────────────────────────────────────────────────────────

    @action(detail=False, methods=['get'], url_path='my-services', permission_classes=[IsAuthenticated])
    def my_services(self, request):
        """GET /api/services/my-services/ — services created by the current provider."""
        qs = Service.objects.select_related('category').filter(provider=request.user)
        serializer = ServiceListSerializer(qs, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['patch'], url_path='toggle-availability', permission_classes=[IsAuthenticated])
    def toggle_availability(self, request, pk=None):
        """
        PATCH /api/services/<id>/toggle-availability/
        Toggle a service's availability. Owner or admin only.
        """
        service = self.get_object()
        if service.provider != request.user and not request.user.is_admin_user:
            return Response(
                {'detail': 'Only the service owner or admin can change availability.'},
                status=status.HTTP_403_FORBIDDEN,
            )
        service.is_available = not service.is_available
        service.save(update_fields=['is_available', 'updated_at'])
        return Response(
            {
                'detail': f"Service {'enabled' if service.is_available else 'disabled'} successfully.",
                'is_available': service.is_available,
            }
        )


class ServiceTimeSlotViewSet(viewsets.ModelViewSet):
    """
    GET  /api/services/<id>/time-slots/ — list (public)
    POST /api/services/<id>/time-slots/ — create (provider/admin only)
    ...
    For simplicity, we'll register it as /api/time-slots/ and filter by ?service=<id>
    """
    serializer_class = ServiceTimeSlotSerializer

    def get_queryset(self):
        qs = ServiceTimeSlot.objects.all()
        service_id = self.request.query_params.get('service')
        if service_id:
            qs = qs.filter(service_id=service_id)
        
        # Optionally filter by active only for non-providers
        if not self.request.user.is_authenticated or not (self.request.user.is_provider or self.request.user.is_admin_user):
            qs = qs.filter(is_active=True)

        return qs

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated(), IsProviderOrAdmin()]

    def perform_create(self, serializer):
        # We assume service is passed in payload
        serializer.save()
