<?php
declare(strict_types=1);

require_once __DIR__ . '/db_connect.php';

$reservations = [];
$dbError = null;

try {
    $conn = get_db_connection();
    $result = $conn->query(
        'SELECT `id`, `full_name`, `email`, `phone`, `reservation_date`, `guests`,
                `preferred_meal`, `special_requests`, `status`, `created_at`
         FROM `reservations`
         ORDER BY `reservation_date` ASC, `created_at` DESC'
    );
    while ($row = $result->fetch_assoc()) {
        $reservations[] = $row;
    }
    $result->free();
    $conn->close();
} catch (Throwable $e) {
    $dbError = 'Could not connect to the MySQL database. Ensure MySQL is started in XAMPP.';
}

function e(?string $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Stored Reservations | Mama Njeri's Kitchen</title>
  <link rel="stylesheet" href="../css/style.css">
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="../html/index.html#home">
        <strong>MAMA NJERI'S</strong><span>TRADITIONAL KITCHEN</span>
      </a>
      <nav aria-label="Reservations navigation">
        <ul>
          <li><a href="../html/index.html#home">Back to Website</a></li>
          <li><a href="../html/index.html#reservation">New Reservation</a></li>
        </ul>
      </nav>
    </div>
  </header>

  <main>
    <section>
      <div class="container">
        <div class="section-heading">
          <p class="eyebrow">Database Records</p>
          <h2>Table Reservations</h2>
          <p>Live reservations stored in the MySQL <code>mama_njeri_kitchen</code> database.</p>
        </div>

        <div class="menu-panel" style="overflow-x: auto;">
          <?php if ($dbError !== null): ?>
            <p class="form-feedback visible error"><?= e($dbError) ?></p>
          <?php elseif (empty($reservations)): ?>
            <p style="text-align: center; color: var(--muted); padding: 18px 0;">
              No reservations have been recorded yet. <a href="../html/index.html#reservation" style="color: var(--green); font-weight: 700;">Book the first table</a>.
            </p>
          <?php else: ?>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Guest Name</th>
                  <th>Contact</th>
                  <th>Date</th>
                  <th>Guests</th>
                  <th>Preferred Meal</th>
                  <th>Special Requests</th>
                  <th>Booked At</th>
                </tr>
              </thead>
              <tbody>
                <?php foreach ($reservations as $r): ?>
                  <tr>
                    <td><?= e((string)$r['id']) ?></td>
                    <td><strong><?= e($r['full_name']) ?></strong></td>
                    <td><?= e($r['phone']) ?><br><small><?= e($r['email']) ?></small></td>
                    <td><?= e($r['reservation_date']) ?></td>
                    <td><?= e((string)$r['guests']) ?></td>
                    <td><?= e($r['preferred_meal'] ?: '—') ?></td>
                    <td><?= e($r['special_requests'] ?: '—') ?></td>
                    <td><?= e($r['created_at']) ?></td>
                  </tr>
                <?php endforeach; ?>
              </tbody>
            </table>
          <?php endif; ?>
        </div>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <p class="copyright" style="border-top: none; margin-top: 0; padding-top: 0;">© 2026 Mama Njeri's Kitchen. All Rights Reserved.</p>
    </div>
  </footer>
</body>
</html>
