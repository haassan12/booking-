"""
Populate the database with Plumber, Electrician, and Coconut Climber services.
Run with: python manage.py shell < populate_new_services.py
"""
import os
import sys
import django
import shutil

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'booking_system.settings')
django.setup()

from django.conf import settings
from accounts.models import User
from services.models import Category, Service, ServiceTimeSlot
from reviews.models import Review

# ── Image source paths (generated images) ──────────────────────────────────────
ARTIFACT_DIR = r"C:\Users\haass\.gemini\antigravity\brain\320675d3-380e-4db0-bcdc-7d5a7937676c"
NEW_ARTIFACT_DIR = r"C:\Users\haass\.gemini\antigravity\brain\cc37bb37-134b-4823-9494-5b5043c94723"

IMAGE_MAP = {
    "plumber":         (ARTIFACT_DIR, "plumber_service_1774448216913.png"),
    "electrician":     (ARTIFACT_DIR, "electrician_service_retry_1774448630935.png"),
    "coconut_climber": (ARTIFACT_DIR, "coconut_climber_service_1774448587113.png"),
    "car_wash":        (NEW_ARTIFACT_DIR, "car_wash_service_1774596775157.png"),
    "home_cleaning":   (NEW_ARTIFACT_DIR, "home_cleaning_service_1774596791618.png"),
}

MEDIA_DEST = os.path.join(settings.MEDIA_ROOT, "service_images")
os.makedirs(MEDIA_DEST, exist_ok=True)

# ── Copy images to media ───────────────────────────────────────────────────────
for key, (src_dir, filename) in IMAGE_MAP.items():
    src = os.path.join(src_dir, filename)
    dst = os.path.join(MEDIA_DEST, f"{key}.png")
    if os.path.exists(src):
        shutil.copy2(src, dst)
        print(f"  [OK] Copied {filename} → {dst}")
    else:
        print(f"  [FAIL] Source not found: {src}")

# ── Clear old data ─────────────────────────────────────────────────────────────
print("\n── Clearing old services and reviews ...")
Review.objects.all().delete()
ServiceTimeSlot.objects.all().delete()
Service.objects.all().delete()
Category.objects.all().delete()
print("  [OK] Done")

# ── Create / get provider user ─────────────────────────────────────────────────
print("\n── Setting up provider user ...")
provider, created = User.objects.get_or_create(
    username="service_pro",
    defaults={
        "email": "provider@example.com",
        "role": "provider",
        "phone": "+91-9876543210",
        "bio": "Professional home-services provider with 10+ years of experience.",
    },
)
if created:
    provider.set_password("provider123")
    provider.save()
    print("  [OK] Created provider: service_pro")
else:
    print("  [OK] Provider already exists: service_pro")

# ── Create customer users (for reviews) ────────────────────────────────────────
print("\n── Setting up customer users ...")
customers = []
customer_data = [
    ("ravi_kumar",  "ravi@example.com",   "Ravi Kumar"),
    ("priya_nair",  "priya@example.com",  "Priya Nair"),
    ("amit_sharma", "amit@example.com",   "Amit Sharma"),
    ("deepa_menon", "deepa@example.com",  "Deepa Menon"),
    ("suresh_babu", "suresh@example.com", "Suresh Babu"),
]
for uname, email, full_name in customer_data:
    first, last = full_name.split(" ", 1)
    user, created = User.objects.get_or_create(
        username=uname,
        defaults={
            "email": email,
            "role": "customer",
            "first_name": first,
            "last_name": last,
        },
    )
    if created:
        user.set_password("customer123")
        user.save()
    customers.append(user)
print(f"  [OK] {len(customers)} customers ready")

# ── Create categories ──────────────────────────────────────────────────────────
print("\n── Creating categories ...")
cat_maintenance, _ = Category.objects.get_or_create(
    name="Property Maintenance",
    defaults={"description": "Home repair and maintenance services", "icon": "🔧"},
)
cat_specialized, _ = Category.objects.get_or_create(
    name="Specialized Labor",
    defaults={"description": "Specialized professional services", "icon": "🌴"},
)
cat_vehicle, _ = Category.objects.get_or_create(
    name="Vehicle Care",
    defaults={"description": "Automotive cleaning and maintenance", "icon": "🚗"},
)
cat_home, _ = Category.objects.get_or_create(
    name="Home Services",
    defaults={"description": "General home cleaning and chores", "icon": "🧹"},
)
print(f"  [OK] Categories: {cat_maintenance.name}, {cat_specialized.name}, {cat_vehicle.name}, {cat_home.name}")

# ── Create services ────────────────────────────────────────────────────────────
print("\n── Creating services ...")
services_data = [
    {
        "name": "Professional Plumber",
        "description": (
            "Expert plumbing services for your home and office. We handle leaky faucets, "
            "clogged drains, pipe repairs, water heater installation, bathroom fitting, "
            "and all types of plumbing emergencies. Available 24/7 for urgent calls."
        ),
        "price": 500.00,
        "category": cat_maintenance,
        "image": "service_images/plumber.png",
        "duration_minutes": 90,
        "location": "Your Location",
    },
    {
        "name": "Certified Electrician",
        "description": (
            "Licensed electrician for all your electrical needs. Services include wiring, "
            "switch & socket installation, ceiling fan fitting, MCB/fuse box repair, "
            "inverter & generator setup, and complete home rewiring. Safety-first approach."
        ),
        "price": 450.00,
        "category": cat_maintenance,
        "image": "service_images/electrician.png",
        "duration_minutes": 60,
        "location": "Your Location",
    },
    {
        "name": "Coconut Tree Climber",
        "description": (
            "Professional coconut tree climbing and harvesting service. Our experienced "
            "climbers safely harvest coconuts, trim dead fronds, inspect tree health, "
            "and handle palm tree maintenance. Serving residential and commercial properties."
        ),
        "price": 350.00,
        "category": cat_specialized,
        "image": "service_images/coconut_climber.png",
        "duration_minutes": 45,
        "location": "Your Location",
    },
    {
        "name": "Mobile Car Wash",
        "description": (
            "Professional exterior and interior car wash at your doorstep. We bring "
            "our own equipment and eco-friendly cleaning supplies to make your car "
            "look brand new without you having to leave home."
        ),
        "price": 299.00,
        "category": cat_vehicle,
        "image": "service_images/car_wash.png",
        "duration_minutes": 45,
        "location": "Your Location",
    },
    {
        "name": "Deep Home Cleaning",
        "description": (
            "Comprehensive home cleaning service covering mopping, dusting, vacuuming, "
            "kitchen, and bathroom deep clean. Sit back and relax while our professionals "
            "make your home sparkle."
        ),
        "price": 799.00,
        "category": cat_home,
        "image": "service_images/home_cleaning.png",
        "duration_minutes": 120,
        "location": "Your Location",
    },
]

created_services = []
for svc_data in services_data:
    svc = Service.objects.create(
        name=svc_data["name"],
        description=svc_data["description"],
        price=svc_data["price"],
        category=svc_data["category"],
        provider=provider,
        image=svc_data["image"],
        is_available=True,
        duration_minutes=svc_data["duration_minutes"],
        location=svc_data["location"],
    )
    created_services.append(svc)
    print(f"  [OK] {svc.name} - Rs.{svc.price}")

    # Add time slots
    slots = [
        ("Morning", "08:00:00", "10:00:00"),
        ("Mid-Morning", "10:00:00", "12:00:00"),
        ("Afternoon", "12:00:00", "14:00:00"),
        ("Evening", "16:00:00", "18:00:00"),
        ("Night", "19:00:00", "21:00:00"),
    ]
    for label, start, end in slots:
        ServiceTimeSlot.objects.create(
            service=svc, label=label, day_of_week='any', start_time=start, end_time=end
        )

# ── Create reviews / ratings ───────────────────────────────────────────────────
print("\n── Creating reviews ...")
reviews_data = [
    # Plumber reviews
    (0, 0, 5, "Excellent work! Fixed my kitchen leak in no time. Very professional."),
    (0, 1, 4, "Good service. Arrived on time and did a clean job."),
    (0, 2, 5, "Highly recommended! Solved a long-standing drainage issue."),
    (0, 3, 4, "Very knowledgeable and friendly. Fair pricing too."),
    (0, 4, 5, "Emergency call at midnight and he still showed up. Lifesaver!"),
    # Electrician reviews
    (1, 0, 5, "Rewired my entire house. Impeccable work and very safe."),
    (1, 1, 5, "Installed ceiling fans in all rooms. Super quick and tidy."),
    (1, 2, 4, "Fixed a tricky short-circuit issue. Good troubleshooting skills."),
    (1, 3, 4, "Reliable and punctual. Will definitely call again."),
    (1, 4, 3, "Decent work, but took a bit longer than expected."),
    # Coconut climber reviews
    (2, 0, 5, "Climbed 6 trees in under an hour. Incredible skill!"),
    (2, 1, 5, "Very experienced. Trimmed all dead fronds and harvested perfectly."),
    (2, 2, 4, "Great service for our temple grounds. Trees look healthy now."),
    (2, 3, 5, "Fast, safe, and affordable. Best climber in the area."),
    (2, 4, 4, "Good work overall. Cleaned up everything after harvesting."),
    # Car Wash reviews
    (3, 0, 5, "Car looks brand new! Great service."),
    (3, 1, 4, "Very convenient and thorough cleaning."),
    (3, 2, 5, "On time and professional. Will book again."),
    (3, 3, 4, "Good value for money."),
    (3, 4, 5, "Excellent attention to detail."),
    # Home Cleaning reviews
    (4, 0, 5, "My house is sparkling clean. Highly recommend!"),
    (4, 1, 5, "Very polite and efficient cleaner."),
    (4, 2, 4, "Did a great job with the bathrooms and kitchen."),
    (4, 3, 5, "Life saver! Cleaning was top notch."),
    (4, 4, 4, "Good job overall, a bit late but understandable."),
]

for svc_idx, cust_idx, rating, comment in reviews_data:
    Review.objects.create(
        user=customers[cust_idx],
        service=created_services[svc_idx],
        rating=rating,
        comment=comment,
    )

print(f"  [OK] {len(reviews_data)} reviews created")

# ── Summary ────────────────────────────────────────────────────────────────────
print("\n" + "=" * 50)
print("  DATABASE POPULATED SUCCESSFULLY!")
print("=" * 50)
for svc in created_services:
    avg = svc.average_rating
    total_reviews = svc.reviews.count()
    print(f"  - {svc.name}: Rs.{svc.price}  Rating: {avg}/5 ({total_reviews} reviews)")
print("=" * 50)
