<?php
require_once 'config.php';
require_once 'auth/middleware.php';

requireAuth();
$db = getDB();

// interests is a JSON column, so MySQL stores whatever shape it is handed. The
// element type therefore has to be checked here: /grandkids/ renders every
// entry as <Chip label={interest}>, and a nested array or object reaches MUI as
// a non-string label, which React throws on - breaking the whole page for an
// admin rather than rejecting the one bad body. The frontend type is string[]
// (Grandkid.interests in app/lib/types.ts) and the page joins the entries with
// ', ', so only strings are ever sent by a real caller. Length is bounded for
// the same reason the other free-text fields here are.
function validateInterests($interests) {
    if (!is_array($interests)) sendError('interests must be an array');
    if (count($interests) > 50) sendError('interests must have 50 entries or fewer');
    foreach ($interests as $interest) {
        if (!is_string($interest)) sendError('each interest must be a string');
        if (mb_strlen($interest) > 100) sendError('each interest must be 100 characters or less');
    }
}

switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        if (isset($_GET['id'])) {
            // Get single grandkid
            $stmt = $db->prepare('SELECT * FROM grandkids WHERE id = ?');
            $stmt->execute([getIntParam('id')]);
            $grandkid = $stmt->fetch();
            if (!$grandkid) sendError('Grandkid not found', 404);
            $grandkid['interests'] = json_decode($grandkid['interests'] ?? '[]', true);
            sendJSON($grandkid);
        } else {
            // List all grandkids
            $stmt = $db->query('SELECT * FROM grandkids ORDER BY name ASC');
            $grandkids = $stmt->fetchAll();
            foreach ($grandkids as &$g) {
                $g['interests'] = json_decode($g['interests'] ?? '[]', true);
            }
            sendJSON($grandkids);
        }
        break;

    case 'POST':
        requireAdmin();
        $input = getJSONInput();
        if (empty($input['name'])) sendError('Name is required');
        // is_string before mb_strlen: PHP 8 throws an uncaught TypeError on array
        // input, which escapes as a fatal 500 instead of the JSON error envelope
        // every other guard here returns.
        if (!is_string($input['name'])) sendError('Name must be a string');
        if (mb_strlen($input['name']) > 100) sendError('Name must be 100 characters or less');
        // is_numeric first: a bare `$input['age'] < 1` lets non-numeric strings
        // ("abc"), booleans, and arrays through, and they then cast to 0.
        if (!isset($input['age']) || !is_numeric($input['age'])) sendError('Valid age is required');
        if ((int) $input['age'] < 1 || (int) $input['age'] > 120) sendError('Age must be between 1 and 120');
        if (isset($input['interests'])) validateInterests($input['interests']);
        if (!empty($input['avatar_color']) && !is_string($input['avatar_color'])) sendError('avatar_color must be a string');
        if (!empty($input['avatar_color']) && !preg_match('/^#[0-9a-fA-F]{6}$/', $input['avatar_color'])) {
            sendError('Invalid avatar_color: must be a 6-digit hex color (e.g. #D2691E)');
        }

        $stmt = $db->prepare(
            'INSERT INTO grandkids (name, age, interests, avatar_color) VALUES (?, ?, ?, ?)'
        );
        $stmt->execute([
            $input['name'],
            (int) $input['age'],
            json_encode($input['interests'] ?? []),
            // !empty, not ??: ?? only substitutes the default for null, so an
            // explicit "avatar_color": "" skipped both guards above (they are
            // !empty too) and was stored as an empty string. The PUT branch
            // uses isset(), so the same body there fails the hex check with a
            // 400 - this makes POST agree with it and with the column DEFAULT.
            !empty($input['avatar_color']) ? $input['avatar_color'] : '#D2691E',
        ]);

        $id = $db->lastInsertId();
        $stmt = $db->prepare('SELECT * FROM grandkids WHERE id = ?');
        $stmt->execute([$id]);
        $grandkid = $stmt->fetch();
        $grandkid['interests'] = json_decode($grandkid['interests'] ?? '[]', true);
        sendJSON($grandkid, 201);
        break;

    case 'PUT':
        requireAdmin();
        if (!isset($_GET['id'])) sendError('ID is required');
        $input = getJSONInput();

        $fields = [];
        $values = [];
        if (isset($input['name'])) {
            if (!is_string($input['name'])) sendError('Name must be a string');
            if (mb_strlen($input['name']) > 100) sendError('Name must be 100 characters or less');
            $fields[] = 'name = ?';
            $values[] = $input['name'];
        }
        if (isset($input['age'])) {
            if (!is_numeric($input['age'])) sendError('Valid age is required');
            if ((int) $input['age'] < 1 || (int) $input['age'] > 120) sendError('Age must be between 1 and 120');
            $fields[] = 'age = ?';
            $values[] = (int) $input['age'];
        }
        if (isset($input['interests'])) {
            validateInterests($input['interests']);
            $fields[] = 'interests = ?';
            $values[] = json_encode($input['interests']);
        }
        if (isset($input['avatar_color'])) {
            if (!is_string($input['avatar_color'])) sendError('avatar_color must be a string');
            if (!preg_match('/^#[0-9a-fA-F]{6}$/', $input['avatar_color'])) {
                sendError('Invalid avatar_color: must be a 6-digit hex color (e.g. #D2691E)');
            }
            $fields[] = 'avatar_color = ?';
            $values[] = $input['avatar_color'];
        }

        if (empty($fields)) sendError('No fields to update');

        $values[] = getIntParam('id');
        $stmt = $db->prepare('UPDATE grandkids SET ' . implode(', ', $fields) . ' WHERE id = ?');
        $stmt->execute($values);

        sendJSON(['success' => true]);
        break;

    case 'DELETE':
        requireAdmin();
        if (!isset($_GET['id'])) sendError('ID is required');
        $stmt = $db->prepare('DELETE FROM grandkids WHERE id = ?');
        $stmt->execute([getIntParam('id')]);
        sendJSON(['success' => true]);
        break;

    default:
        sendError('Method not allowed', 405);
}
