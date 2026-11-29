<?php
declare(strict_types=1);

// Allow local cross-origin submissions (e.g., if index.html is opened via file:// or Live Server while XAMPP runs)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, X-Requested-With');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require_once __DIR__ . '/db_connect.php';

$wantsJson = (
    (isset($_SERVER['HTTP_ACCEPT']) && strpos($_SERVER['HTTP_ACCEPT'], 'application/json') !== false) ||
    (isset($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest')
);

function respond(bool $success, string $message, array $errors = [], int $httpCode = 200, ?int $reservationId = null): void
{
    global $wantsJson;

    if ($wantsJson) {
        http_response_code($httpCode);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode([
            'success' => $success,
            'message' => $message,
            'errors' => $errors,
            'reservation_id' => $reservationId,
        ]);
        exit;
    }

    $status = $success ? 'success' : 'error';
    $redirectUrl = '../html/index.html?status=' . urlencode($status) . '&msg=' . urlencode($message) . '#reservation';
    header('Location: ' . $redirectUrl);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method. Please submit the reservation form.', [], 405);
}

$fullName = trim((string)($_POST['name'] ?? ''));
$email = trim((string)($_POST['email'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? ''));
$date = trim((string)($_POST['date'] ?? ''));
$guestsRaw = trim((string)($_POST['guests'] ?? ''));
$preferredMeal = trim((string)($_POST['meal'] ?? ''));
$specialRequests = trim((string)($_POST['requests'] ?? ''));

$errors = [];

if ($fullName === '' || mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120) {
    $errors['name'] = 'Full name must be between 2 and 120 characters.';
} elseif (!preg_match("/^[\p{L}\s'.-]+$/u", $fullName)) {
    $errors['name'] = 'Full name should contain letters and spaces only.';
}

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please provide a valid email address.';
}

$normalizedPhone = preg_replace('/[\s().-]+/', '', $phone ?? '');
if ($normalizedPhone === '' || !preg_match('/^\+?\d{7,15}$/', $normalizedPhone)) {
    $errors['phone'] = 'Please provide a valid telephone number.';
}

$dateObj = DateTime::createFromFormat('Y-m-d', $date);
$todayStr = (new DateTime('today'))->format('Y-m-d');
if (!$dateObj || $dateObj->format('Y-m-d') !== $date) {
    $errors['date'] = 'Please select a valid reservation date.';
} elseif ($date < $todayStr) {
    $errors['date'] = 'Reservation date cannot be in the past.';
}

$guests = filter_var($guestsRaw, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1, 'max_range' => 30],
]);
if ($guests === false) {
    $errors['guests'] = 'Number of guests must be between 1 and 30.';
}

$allowedMeals = [
    '',
    'Nyama Choma',
    'Ugali & Beef',
    'Chicken Pilau',
    'Chapati & Beans',
    'Githeri',
    'Mukimo',
    'Family Weekend Combo',
    'Other',
];
if (!in_array($preferredMeal, $allowedMeals, true)) {
    $preferredMeal = 'Other';
}

if (mb_strlen($specialRequests) > 500) {
    $errors['requests'] = 'Special requests must not exceed 500 characters.';
}

if (!empty($errors)) {
    respond(false, 'Please correct the highlighted errors in your reservation form.', $errors, 422);
}

try {
    $conn = get_db_connection();

    $stmt = $conn->prepare(
        'INSERT INTO `reservations`
            (`full_name`, `email`, `phone`, `reservation_date`, `guests`, `preferred_meal`, `special_requests`)
         VALUES (?, ?, ?, ?, ?, ?, ?)'
    );

    $mealOrNull = $preferredMeal !== '' ? $preferredMeal : null;
    $requestsOrNull = $specialRequests !== '' ? $specialRequests : null;

    $stmt->bind_param(
        'ssssiss',
        $fullName,
        $email,
        $phone,
        $date,
        $guests,
        $mealOrNull,
        $requestsOrNull
    );

    $stmt->execute();
    $reservationId = (int)$conn->insert_id;

    $stmt->close();
    $conn->close();

    $formattedDate = (new DateTime($date))->format('F j, Y');
    $confirmMsg = sprintf(
        'Asante, %s! Your reservation (#%d) for %d %s on %s has been received.',
        $fullName,
        $reservationId,
        $guests,
        $guests === 1 ? 'guest' : 'guests',
        $formattedDate
    );

    respond(true, $confirmMsg, [], 201, $reservationId);
} catch (Throwable $e) {
    respond(
        false,
        'A database error occurred while saving your reservation. Please verify MySQL is running in XAMPP.',
        [],
        500
    );
}
