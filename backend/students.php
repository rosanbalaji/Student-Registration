<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * Send a JSON response and terminate execution.
 */
function respond(int $statusCode, array $payload): void
{
    http_response_code($statusCode);
    echo json_encode($payload);
    exit;
}

/**
 * Read and decode JSON request body.
 */
function getJsonInput(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        respond(400, [
            'success' => false,
            'message' => 'Invalid JSON request payload.',
        ]);
    }

    return $decoded;
}

/**
 * Validate and sanitize the 6 required student fields.
 */
function validateStudentPayload(array $input): array
{
    $allowedGenders = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];

    $fullName = trim((string)($input['full_name'] ?? ''));
    $email = strtolower(trim((string)($input['email'] ?? '')));
    $phone = trim((string)($input['phone'] ?? ''));
    $dob = trim((string)($input['dob'] ?? ''));
    $gender = trim((string)($input['gender'] ?? ''));
    $course = trim((string)($input['course'] ?? ''));

    $errors = [];

    if ($fullName === '' || mb_strlen($fullName) < 2 || mb_strlen($fullName) > 120) {
        $errors['full_name'] = 'Full name must be between 2 and 120 characters.';
    }

    if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 160) {
        $errors['email'] = 'Please enter a valid email address.';
    }

    $digitsOnly = preg_replace('/\D+/', '', $phone);
    if ($digitsOnly === '' || strlen($digitsOnly) < 10 || strlen($digitsOnly) > 15) {
        $errors['phone'] = 'Phone number must contain 10 to 15 digits.';
    }

    $dobObj = DateTime::createFromFormat('Y-m-d', $dob);
    $today = new DateTime('today');
    if (!$dobObj || $dobObj->format('Y-m-d') !== $dob) {
        $errors['dob'] = 'Please enter a valid date of birth (YYYY-MM-DD).';
    } elseif ($dobObj > $today) {
        $errors['dob'] = 'Date of birth cannot be in the future.';
    }

    if (!in_array($gender, $allowedGenders, true)) {
        $errors['gender'] = 'Please select a valid gender option.';
    }

    if ($course === '' || mb_strlen($course) > 100) {
        $errors['course'] = 'Please select or enter a course.';
    }

    if (!empty($errors)) {
        respond(422, [
            'success' => false,
            'message' => 'Validation failed.',
            'errors' => $errors,
        ]);
    }

    return [
        'full_name' => $fullName,
        'email' => $email,
        'phone' => $phone,
        'dob' => $dob,
        'gender' => $gender,
        'course' => $course,
    ];
}

$method = $_SERVER['REQUEST_METHOD'];

// Support ?id=... query parameter for single-record GET, PUT, DELETE
$id = isset($_GET['id']) ? filter_var($_GET['id'], FILTER_VALIDATE_INT) : null;

try {
    if ($method === 'GET') {
        if ($id !== null && $id !== false) {
            $stmt = $pdo->prepare(
                'SELECT id, full_name, email, phone, dob, gender, course, created_at, updated_at
                 FROM students WHERE id = ?'
            );
            $stmt->execute([$id]);
            $student = $stmt->fetch();

            if (!$student) {
                respond(404, ['success' => false, 'message' => 'Student not found.']);
            }

            respond(200, ['success' => true, 'data' => $student]);
        }

        $stmt = $pdo->query(
            'SELECT id, full_name, email, phone, dob, gender, course, created_at, updated_at
             FROM students ORDER BY id DESC'
        );
        $students = $stmt->fetchAll();

        respond(200, ['success' => true, 'data' => $students]);
    }

    if ($method === 'POST') {
        $data = validateStudentPayload(getJsonInput());

        $checkStmt = $pdo->prepare('SELECT id FROM students WHERE email = ? LIMIT 1');
        $checkStmt->execute([$data['email']]);
        if ($checkStmt->fetch()) {
            respond(409, [
                'success' => false,
                'message' => 'A student with this email is already registered.',
                'errors' => ['email' => 'Email already exists.'],
            ]);
        }

        $insertStmt = $pdo->prepare(
            'INSERT INTO students (full_name, email, phone, dob, gender, course)
             VALUES (?, ?, ?, ?, ?, ?)'
        );
        $insertStmt->execute([
            $data['full_name'],
            $data['email'],
            $data['phone'],
            $data['dob'],
            $data['gender'],
            $data['course'],
        ]);

        $newId = (int)$pdo->lastInsertId();
        $fetchStmt = $pdo->prepare(
            'SELECT id, full_name, email, phone, dob, gender, course, created_at, updated_at
             FROM students WHERE id = ?'
        );
        $fetchStmt->execute([$newId]);

        respond(201, [
            'success' => true,
            'message' => 'Student registered successfully.',
            'data' => $fetchStmt->fetch(),
        ]);
    }

    if ($method === 'PUT') {
        $input = getJsonInput();
        $targetId = $id ?: filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

        if (!$targetId) {
            respond(400, ['success' => false, 'message' => 'Valid student ID is required for update.']);
        }

        $existsStmt = $pdo->prepare('SELECT id FROM students WHERE id = ? LIMIT 1');
        $existsStmt->execute([$targetId]);
        if (!$existsStmt->fetch()) {
            respond(404, ['success' => false, 'message' => 'Student not found.']);
        }

        $data = validateStudentPayload($input);

        $dupStmt = $pdo->prepare('SELECT id FROM students WHERE email = ? AND id != ? LIMIT 1');
        $dupStmt->execute([$data['email'], $targetId]);
        if ($dupStmt->fetch()) {
            respond(409, [
                'success' => false,
                'message' => 'Another student is already registered with this email.',
                'errors' => ['email' => 'Email already exists.'],
            ]);
        }

        $updateStmt = $pdo->prepare(
            'UPDATE students
             SET full_name = ?, email = ?, phone = ?, dob = ?, gender = ?, course = ?
             WHERE id = ?'
        );
        $updateStmt->execute([
            $data['full_name'],
            $data['email'],
            $data['phone'],
            $data['dob'],
            $data['gender'],
            $data['course'],
            $targetId,
        ]);

        $fetchStmt = $pdo->prepare(
            'SELECT id, full_name, email, phone, dob, gender, course, created_at, updated_at
             FROM students WHERE id = ?'
        );
        $fetchStmt->execute([$targetId]);

        respond(200, [
            'success' => true,
            'message' => 'Student updated successfully.',
            'data' => $fetchStmt->fetch(),
        ]);
    }

    if ($method === 'DELETE') {
        $input = getJsonInput();
        $targetId = $id ?: filter_var($input['id'] ?? null, FILTER_VALIDATE_INT);

        if (!$targetId) {
            respond(400, ['success' => false, 'message' => 'Valid student ID is required for deletion.']);
        }

        $deleteStmt = $pdo->prepare('DELETE FROM students WHERE id = ?');
        $deleteStmt->execute([$targetId]);

        if ($deleteStmt->rowCount() === 0) {
            respond(404, ['success' => false, 'message' => 'Student not found.']);
        }

        respond(200, [
            'success' => true,
            'message' => 'Student deleted successfully.',
            'id' => (int)$targetId,
        ]);
    }

    respond(405, ['success' => false, 'message' => 'Method not allowed.']);
} catch (PDOException $e) {
    respond(500, [
        'success' => false,
        'message' => 'Database operation failed.',
        'error' => $e->getMessage(),
    ]);
}
