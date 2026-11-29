<?php
// Database configuration
// Loads credentials from secrets file outside web root
$isLocalDev = php_sapi_name() === 'cli-server';

// Resolve home directory (HOME not always set under LiteSpeed/Apache)
$homeDir = $_SERVER['HOME'] ?? getenv('HOME') ?: null;
if (!$homeDir && isset($_SERVER['DOCUMENT_ROOT'])) {
    $homeDir = dirname($_SERVER['DOCUMENT_ROOT']);
}

$secretsFile = $isLocalDev
    ? $homeDir . '/auth_secrets_dev.php'
    : $homeDir . '/auth_secrets.php';

if (file_exists($secretsFile)) {
    require_once $secretsFile;
} else {
    // Fallback for backwards compatibility during migration
    if ($isLocalDev) {
        define('GRANDKID_DB_HOST', '127.0.0.1');
        define('GRANDKID_DB_NAME', 'grandkid_arcade');
        define('GRANDKID_DB_USER', 'app_user');
        define('GRANDKID_DB_PASS', 'devpassword');
        define('AUTH_DB_HOST', '127.0.0.1');
        define('AUTH_DB_NAME', 'rickwphillips_auth');
        define('AUTH_DB_USER', 'app_user');
        define('AUTH_DB_PASS', 'devpassword');
        define('JWT_SECRET', 'local-dev-jwt-secret-change-in-production');
        define('ALLOWED_ORIGINS', 'http://localhost:3002');
    } else {
        // Production should always use secrets file
        http_response_code(500);
        echo json_encode(['error' => 'Server configuration error']);
        exit();
    }
}

// Game slugs accepted by the score and favorite endpoints. Kept here rather
// than inline in each endpoint so the two copies cannot drift apart. Mirrors
// the registry in app/lib/gameRegistry.ts.
const VALID_GAME_SLUGS = [
    'color-match',
    'slide-puzzle',
    'connect-4',
    'hangman',
    'word-search',
    'jigsaw-puzzle',
    'math-flash-cards',
    'simon-says',
    'whack-a-mole',
];

// Bounds of a signed MySQL INT, the column type behind every integer these
// endpoints write (grandkids.id, game_plays.grandkid_id/score, favorites.*).
// Checked in PHP so an out-of-range value returns the usual JSON 400 instead of
// reaching execute(), where MySQL strict mode raises error 1264 ("Out of range
// value"). Nothing here wraps execute() in a try/catch and getDB() only catches
// the connection, so that PDOException escapes as an uncaught fatal 500.
const DB_INT_MIN = -2147483648;
const DB_INT_MAX = 2147483647;

// Dynamic CORS - check origin against allowed list
$allowedOrigins = array_map('trim', explode(',', ALLOWED_ORIGINS));
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

// Always allow localhost in dev
if ($isLocalDev) {
    $allowedOrigins[] = 'http://localhost:3002';
    $allowedOrigins[] = 'http://localhost:8082';
}

if (in_array($origin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
} elseif ($isLocalDev) {
    header('Access-Control-Allow-Origin: *');
}

header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json');

// Hardening headers on every API response. These replies carry personal data
// about children and, on the admin endpoints, the hangman answer key, so none
// of it should be MIME-sniffed, framed, written to a shared cache, or leaked to
// a third party through a Referer. Set here rather than per-endpoint so a new
// endpoint cannot forget them: every one of them require_once's this file.
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Create PDO connection to grandkid database
function getDB() {
    try {
        $pdo = new PDO(
            'mysql:host=' . GRANDKID_DB_HOST . ';dbname=' . GRANDKID_DB_NAME . ';charset=utf8mb4',
            GRANDKID_DB_USER,
            GRANDKID_DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
        return $pdo;
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed']);
        exit();
    }
}

// Helper to get JSON input
function getJSONInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true) ?? [];
}

// Helper to send JSON response
function sendJSON($data, $status = 200) {
    http_response_code($status);
    echo json_encode($data);
    exit();
}

// Helper to send error response
function sendError($message, $status = 400) {
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit();
}

// Helper to read an integer id out of the query string.
//
// A bare (int) cast is not a validation step. (int) on an array yields 1 with no
// diagnostic and (int) on a non-numeric string yields 0, so a malformed request
// silently addresses a real row instead of being rejected: ?id[]=x reaches
// exactly the same code path as ?id=1. $_GET values are always strings or
// arrays, so requiring a digit string rejects the array case and the
// "1.9"/"abc" cases together, and returns the same 400 JSON envelope the rest
// of the guards in these endpoints use.
function getIntParam($key) {
    $value = $_GET[$key] ?? null;
    if (!is_string($value) || !preg_match('/^-?\d+$/', $value)) {
        sendError("Invalid $key", 400);
    }
    // Compared before the cast: a 30-digit string satisfies the regex above, but
    // (int) saturates it to PHP_INT_MAX, so the range test has to read the
    // original digits. The unary + yields a float for oversized digit strings,
    // which still compares exactly at this magnitude.
    if (+$value < DB_INT_MIN || +$value > DB_INT_MAX) {
        sendError("Invalid $key", 400);
    }
    return (int) $value;
}

// The same idea as getIntParam(), for an integer field arriving in a JSON body.
//
// json_decode() can hand back ints, floats, strings, bools, arrays or null, and
// a bare (int) cast flattens all of them without a diagnostic: (int) ["x"] is 1,
// so a malformed body writes a real row instead of being rejected. is_numeric()
// is the same guard grandkids.php already applies to age, and it rejects arrays,
// bools and non-numeric strings while accepting every real caller, which sends a
// JSON number (see SubmitScoreInput/ToggleFavoriteInput in app/lib/types.ts).
function getIntField($input, $key) {
    if (!isset($input[$key]) || !is_numeric($input[$key])) {
        sendError("Invalid $key", 400);
    }
    // Same reason as getIntParam(): bound the value before (int) collapses it.
    if (+$input[$key] < DB_INT_MIN || +$input[$key] > DB_INT_MAX) {
        sendError("Invalid $key", 400);
    }
    return (int) $input[$key];
}
