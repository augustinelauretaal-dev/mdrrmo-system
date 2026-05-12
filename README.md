# MDRRMO Rescue & Tracking System
### Santo Domingo, Nueva Ecija, Philippines

A production-ready disaster response and rescue coordination web application.

---

## Tech Stack

**Frontend:** Next.js 15, TypeScript, Tailwind CSS, Framer Motion, React Leaflet, Zustand, Axios  
**Backend:** Laravel 12, PHP 8.3+, MySQL 8.0+, Laravel Sanctum, Laravel Reverb (WebSockets)

---

## Quick Start

### Prerequisites
- Node.js 20+
- PHP 8.3+
- Composer
- MySQL 8.0+

---

### Frontend Setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
npm run dev
```

Frontend runs at: http://localhost:3000

---

### Backend Setup

```bash
cd backend

# Install dependencies
composer install

# Copy env
cp .env.example .env

# Generate app key
php artisan key:generate

# Create database
mysql -u root -e "CREATE DATABASE mdrrmo_db;"

# Run migrations
php artisan migrate

# Seed database
php artisan db:seed

# Start server
php artisan serve

# Start WebSocket server (separate terminal)
php artisan reverb:start

# Start queue worker (separate terminal)
php artisan queue:work
```

Backend runs at: http://localhost:8000

---

## Default Credentials

| Role    | Email                    | Password      |
|---------|--------------------------|---------------|
| Admin   | admin@mdrrmo.gov.ph      | Admin@12345   |
| Citizen | citizen@example.com      | Citizen@12345 |

---

## System Modules

| Module                  | Route              | Description                          |
|-------------------------|--------------------|--------------------------------------|
| Landing Page            | /home              | Public landing page                  |
| Login                   | /login             | Authentication                       |
| Register                | /signup            | Citizen registration                 |
| Admin Dashboard         | /admin             | Analytics & overview                 |
| Citizens Management     | /admin/citizens    | View & manage registered citizens    |
| Rescue Requests         | /admin/rescue-requests | Manage SOS requests              |
| Live Map                | /admin/map         | Real-time GPS tracking map           |
| Evacuation Centers      | /admin/evacuation  | Manage evacuation centers            |
| Rescue Teams            | /admin/teams       | Manage rescue teams                  |
| Announcements           | /admin/announcements | Broadcast emergency alerts         |
| Reports                 | /admin/reports     | Analytics and charts                 |
| User Dashboard          | /user              | Citizen portal                       |
| SOS Button              | /user (floating)   | Emergency rescue request             |
| My Requests             | /user/requests     | View rescue request history          |
| Notifications           | /user/notifications | Alerts and updates                  |
| Profile                 | /user/profile      | Edit personal information            |

---

## API Endpoints

### Authentication
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
POST /api/auth/forgot-password
POST /api/auth/reset-password
```

### User
```
GET  /api/user/profile
PUT  /api/user/profile
POST /api/rescue/request
GET  /api/rescue/my-requests
GET  /api/notifications
PUT  /api/notifications/{id}/read
```

### Admin
```
GET  /api/admin/dashboard
GET  /api/admin/citizens
GET  /api/admin/rescue-requests
POST /api/admin/rescue-requests/{id}/assign
POST /api/admin/rescue-requests/{id}/complete
GET  /api/admin/teams
POST /api/admin/announcements
POST /api/admin/announcements/{id}/broadcast
```

### Tracking
```
POST /api/tracking/location
GET  /api/map/live
GET  /api/map/evacuation-centers
```

---

## Map Center
- **Coordinates:** 15.4106, 120.9881 (Santo Domingo, Nueva Ecija)
- **Default Zoom:** 13

---

## Barangays Covered
Abar 1st, Abar 2nd, Bagong Sikat, Caanawan, Calaocan, Camanacsacan,
Culaylay, Dizol, Kita-Kita, Malasin, Manicla, Palestina, Parang Mangga,
San Agustin, San Juan, San Mauricio, Sto. Rosario Norte, Sto. Rosario Sur,
Sinipit Bubon, Sto. Tomas, Sibut, Villa Joson, Villa Marina, Poblacion

---

## Emergency Hotlines
- MDRRMO: (044) 940-0000
- BFP: (044) 940-1111
- PNP: (044) 940-2222
- RHU: (044) 940-3333
- National Emergency: 911

---

## License
Government of Santo Domingo, Nueva Ecija — All Rights Reserved
