# MVP Plan: Football Match Ticket Booking Platform

## Description
An MVP ticket booking platform where users can browse upcoming football matches, pick seats on an interactive stadium map, and complete a mock booking checkout.

## Tech Stack
- **frontend**: HTML5 + CSS3 + Vanilla JavaScript
- **backend**: PHP 8 (built-in server / Apache)
- **database**: SQLite (PDO)
- **testing**: Playwright

## Features
1. Match listing — upcoming fixtures with teams, date, stadium, and ticket price tiers
2. Interactive seat map — visual stadium grid showing available/booked seats by zone (VIP, Standard, Economy)
3. Booking flow — seat selection → attendee details form → mock payment → confirmation
4. Booking confirmation — unique booking reference, printable ticket summary with match + seat info
5. Admin view — simple dashboard listing all bookings with seat/revenue summary

## Pages
- Matches
- Seat Selection
- Checkout
- Confirmation
- Admin Dashboard

## API Endpoints
- GET /api/matches.php — list all upcoming matches
- GET /api/seats.php?match_id={id} — seat availability grid for a match
- POST /api/bookings.php — create booking, lock seats
- GET /api/booking.php?ref={ref} — retrieve booking by reference
- GET /api/admin/bookings.php — list all bookings (admin)

## Data Models
### Match
Fields: id, home_team, away_team, stadium, match_date, price_vip, price_standard, price_economy, created_at

### Seat
Fields: id, match_id, zone, row, number, status, price

### Booking
Fields: id, booking_ref, match_id, attendee_name, attendee_email, total_price, payment_status, created_at

### BookingSeat
Fields: id, booking_id, seat_id
