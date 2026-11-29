# Mama Njeri's Kitchen — A Taste of Kenya

A responsive, one-page restaurant website built with **HTML**, **CSS**, **JavaScript**, **PHP**, and **MySQL** (via XAMPP).

## Features

- **Navigation & Hero Banner** — Sticky navigation header and full-width welcome banner.
- **About Us & Our Services** — Restaurant story alongside Dine-In, Food Delivery, and Outside Catering highlights.
- **Food & Drinks Menus** — Traditional Kenyan main meals, refreshing drinks, and opening hours.
- **Image Gallery** — Authentic Kenyan dish photography with interactive lightbox preview.
- **Special Offers** — Family Weekend Combo with one-click meal pre-selection.
- **Reservation Form** — Client-side JavaScript validation and server-side PHP + MySQL storage using prepared statements.
- **Testimonials & Contact Information** — Customer reviews, Westlands location details, and opening hours.

## Project Structure

```text
Mama-Njeri-Kitchen/
├── html/
│   └── index.html               # Main responsive one-page website
├── css/
│   └── style.css                # Layout, typography, and responsive styles
├── javascript/
│   └── script.js                # Form validation, AJAX submission, and gallery lightbox
├── php/
│   ├── db_connect.php           # MySQL/MariaDB database connection helper
│   ├── reserve.php              # Server-side validation and reservation insertion
│   └── view_reservations.php    # Live view of stored MySQL reservations
├── images/                      # Authentic Kenyan cuisine & kitchen photographs
├── database/
│   └── mama_njeri_kitchen.sql   # SQL schema for the database and reservations table
└── index.php                    # Root entry redirect to html/index.html
```

## Running Locally with XAMPP

1. Copy or clone this project folder into `C:\xampp\htdocs\Mama-Njeri-Kitchen`.
2. Open the **XAMPP Control Panel** and start **Apache** and **MySQL**.
3. Import `database/mama_njeri_kitchen.sql` via **phpMyAdmin** (`http://localhost/phpmyadmin`) or run:
   ```bash
   C:\xampp\mysql\bin\mysql.exe -u root < database/mama_njeri_kitchen.sql
   ```
   *(Note: `php/db_connect.php` also initializes the database and table automatically if not yet imported.)*
4. Visit `http://localhost/Mama-Njeri-Kitchen/` (or `http://localhost/Mama-Njeri-Kitchen/html/index.html`) in your browser.

## Image Credits

All photographs are genuine, watermark-free culinary and kitchen photographs sourced from:
- **Wikimedia Commons (`Category:Cuisine_of_Kenya`)**: *Nyama Choma (BBQ the Kenyan way)*, *Ugali, beef and vegetables*, *Pilau Rice (Mixed Spiced Rice) & Beef*, *Pilau, beans & chapati*, *Githeri with avocado*, and *Mukimo & Beef Stew* (licensed under Creative Commons CC BY-SA).
- **Unsplash**: Hero meal banner, kitchen preparation photo, and grilled platter photo (Unsplash License).
