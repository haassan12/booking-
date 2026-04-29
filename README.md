# Smart Service Booking System

A **Django REST Framework** backend for a Smart Service Booking System.  
Features JWT authentication, role-based permissions, MySQL storage, and 4 apps.

---

## Tech Stack

| Tech | Version |
|------|---------|
| Django | 4.2 |
| Django REST Framework | 3.14 |
| djangorestframework-simplejwt | 5.3 |
| mysqlclient | 2.2 |
| python-decouple | 3.8 |
| django-cors-headers | 4.3 |

---

## Project Structure

```
booking/
├── manage.py
├── requirements.txt
├── .env                        ← configure your DB credentials here
├── booking_system/             ← Django project package
│   ├── settings.py
│   ├── urls.py
│   ├── wsgi.py
│   └── asgi.py
├── accounts/                   ← Custom user model + JWT auth
├── services/                   ← Service & Category models
├── bookings/                   ← Booking model
└── reviews/                    ← Review model
```

---

## Quick Start

### 1. Create & activate a virtual environment
```bash
python -m venv venv
venv\Scripts\activate       # Windows
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Configure `.env`
Edit `.env` with your MySQL credentials:
```
DB_NAME=booking_db
DB_USER=root
DB_PASSWORD=yourpassword
DB_HOST=localhost
DB_PORT=3306
```

### 4. Create the MySQL database
```sql
CREATE DATABASE booking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 5. Run migrations
```bash
python manage.py makemigrations
python manage.py migrate
```

### 6. Create a superuser
```bash
python manage.py createsuperuser
```

### 7. Start the development server
```bash
python manage.py runserver
```

---

## API Endpoints

### Auth (`/api/auth/`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/register/` | Register new user | Public |
| POST | `/login/` | Login → returns JWT tokens | Public |
| POST | `/logout/` | Blacklist refresh token | Required |
| POST | `/token/refresh/` | Refresh access token | Public |
| GET/PUT | `/profile/` | View/update own profile | Required |
| PUT | `/change-password/` | Change password | Required |
| GET | `/users/` | List all users | Admin |
| GET/PUT/DELETE | `/users/<id>/` | Manage a user | Admin |

### Services (`/api/services/`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List services | Public |
| POST | `/` | Create service | Provider/Admin |
| GET | `/recommendations/` | Top 5 by rating/bookings | Public |
| GET | `/<id>/` | Service detail | Public |
| PUT/PATCH | `/<id>/` | Update service | Owner/Admin |
| DELETE | `/<id>/` | Delete service | Owner/Admin |
| GET | `/my_services/` | Own services | Provider |
| GET/POST | `/categories/` | List/create categories | Public/Admin |

### Bookings (`/api/bookings/`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List bookings (role-filtered) | Required |
| POST | `/` | Create booking | Customer |
| GET | `/<id>/` | Booking detail | Required |
| PATCH | `/<id>/update_status/` | Change status | Provider/Admin |
| PATCH | `/<id>/cancel/` | Cancel booking | Owner/Admin |

### Reviews (`/api/reviews/`)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/` | List reviews | Public |
| POST | `/` | Create review | Customer |
| GET | `/<id>/` | Review detail | Public |
| PUT/PATCH | `/<id>/` | Update review | Owner/Admin |
| DELETE | `/<id>/` | Delete review | Owner/Admin |

---

## Authentication

JWT auth via `Authorization: Bearer <access_token>` header.

**Register:**
```json
POST /api/auth/register/
{
  "username": "alice",
  "email": "alice@example.com",
  "first_name": "Alice",
  "last_name": "Smith",
  "password": "securepass123",
  "password2": "securepass123",
  "role": "customer"
}
```

**Login:**
```json
POST /api/auth/login/
{
  "email": "alice@example.com",
  "password": "securepass123"
}
```
→ Returns `{ tokens: { access, refresh }, user: {...} }`

---

## User Roles

| Role | Permissions |
|------|-------------|
| `customer` | Create bookings, write reviews, view own bookings |
| `provider` | Create/manage own services, confirm/complete bookings for their services |
| `admin` | Full access to everything |
