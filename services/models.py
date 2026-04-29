from django.db import models
from django.conf import settings


class Category(models.Model):
    """Service category (e.g., Cleaning, Plumbing, Tutoring)."""

    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True, null=True)
    icon = models.CharField(max_length=50, blank=True, null=True, help_text="Icon class name or emoji")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = 'Categories'
        ordering = ['name']

    def __str__(self):
        return self.name


class Service(models.Model):
    """A service offered by a provider."""

    name = models.CharField(max_length=200)
    description = models.TextField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.ForeignKey(
        Category,
        on_delete=models.SET_NULL,
        null=True,
        related_name='services',
    )
    provider = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='services',
        limit_choices_to={'role': 'provider'},
    )
    image = models.ImageField(upload_to='service_images/', blank=True, null=True)
    is_available = models.BooleanField(default=True)
    duration_minutes = models.PositiveIntegerField(
        default=60,
        help_text="Approximate duration in minutes",
    )
    location = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} by {self.provider.username}"

    @property
    def active_time_slots(self):
        return self.time_slots.filter(is_active=True)

    @property
    def average_rating(self):
        reviews = self.reviews.all()
        if reviews.exists():
            return round(reviews.aggregate(avg=models.Avg('rating'))['avg'], 1)
        return None

    @property
    def total_bookings(self):
        return self.bookings.count()


class ServiceTimeSlot(models.Model):
    """
    A provider-defined available time window for a service.
    e.g. "Morning — 08:00 to 10:00" on any day.
    """

    DAY_CHOICES = [
        ('any',  'Any Day'),
        ('mon',  'Monday'),
        ('tue',  'Tuesday'),
        ('wed',  'Wednesday'),
        ('thu',  'Thursday'),
        ('fri',  'Friday'),
        ('sat',  'Saturday'),
        ('sun',  'Sunday'),
    ]

    service    = models.ForeignKey(Service, on_delete=models.CASCADE, related_name='time_slots')
    label      = models.CharField(max_length=60, help_text="e.g. Morning, Afternoon")
    day_of_week = models.CharField(max_length=10, choices=DAY_CHOICES, default='any')
    start_time = models.TimeField()
    end_time   = models.TimeField()
    is_active  = models.BooleanField(default=True)

    class Meta:
        ordering = ['start_time']

    def __str__(self):
        return f"{self.label} ({self.start_time}–{self.end_time}) — {self.service.name}"
