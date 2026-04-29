from rest_framework import viewsets, filters
from rest_framework.permissions import IsAuthenticated, AllowAny

from .models import Review
from .serializers import ReviewSerializer
from accounts.permissions import IsOwnerOrAdmin


class ReviewViewSet(viewsets.ModelViewSet):
    """
    GET  /api/reviews/         — list (public, supports ?service=, ?user=, ?min_rating=)
    GET  /api/reviews/<id>/    — retrieve (public)
    POST /api/reviews/         — create (authenticated; one review per service)
    PUT/PATCH /api/reviews/<id>/ — update (owner or admin)
    DELETE /api/reviews/<id>/  — delete (owner or admin)
    """

    queryset = Review.objects.select_related('user', 'service').all()
    serializer_class = ReviewSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['comment', 'service__name', 'user__username']
    ordering_fields = ['rating', 'created_at']
    ordering = ['-created_at']

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        if self.action in ['update', 'partial_update', 'destroy']:
            return [IsAuthenticated(), IsOwnerOrAdmin()]
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = super().get_queryset()

        # Filter reviews for a specific service
        service_id = self.request.query_params.get('service')
        if service_id:
            qs = qs.filter(service_id=service_id)

        # Filter reviews by a specific user
        user_id = self.request.query_params.get('user')
        if user_id:
            qs = qs.filter(user_id=user_id)

        # Filter by minimum rating (e.g. ?min_rating=4)
        min_rating = self.request.query_params.get('min_rating')
        if min_rating:
            try:
                qs = qs.filter(rating__gte=int(min_rating))
            except ValueError:
                pass

        # Filter by exact rating (e.g. ?rating=5)
        rating = self.request.query_params.get('rating')
        if rating:
            try:
                qs = qs.filter(rating=int(rating))
            except ValueError:
                pass

        return qs
