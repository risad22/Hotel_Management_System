# Comfort for You — Hotel Management

Pages:
- Home (`index.html`)
- Rooms (`rooms.html`) — filters + direct image URLs
- Booking (`booking.html`)
- Login (`login.html`) & Register (`register.html`)
- User Dashboard (`dashboard.html`)
- Admin Dashboard (`admin.html`)
- Styles (`styles.css`)
- Frontend JS (`app.js`)
- Database (`database.sql`)

## Run (front-end demo)
Open `index.html` in a browser. Uses `localStorage` for demo (no server).

Admin demo user: `abir.shuvro25@gmail.com / 1234`

## Backend notes
- Set `USE_LOCAL=false` and wire to REST endpoints.
- Use `database.sql` to create schema in MySQL/MariaDB.
- Hash passwords with bcrypt; never store plaintext.
