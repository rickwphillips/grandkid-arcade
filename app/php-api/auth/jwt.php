<?php
// JWT helper functions - manual HS256 implementation (no Composer required)

function base64url_encode($data) {
    return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
}

function base64url_decode($data) {
    return base64_decode(strtr($data, '-_', '+/'));
}

function jwt_encode($payload, $secret) {
    $header = base64url_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64url_encode(json_encode($payload));
    $signature = base64url_encode(
        hash_hmac('sha256', "$header.$payload", $secret, true)
    );
    return "$header.$payload.$signature";
}

function jwt_decode($token, $secret) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }

    [$header, $payload, $signature] = $parts;

    // Pin the algorithm. The signature below is always recomputed as HS256, so
    // a token claiming "none" or RS256 already failed hash_equals() and this
    // adds no new rejection today; it keeps that true if the verify below is
    // ever refactored to read the header's alg.
    $headerData = json_decode(base64url_decode($header), true);
    if (!is_array($headerData) || ($headerData['alg'] ?? '') !== 'HS256') {
        return false;
    }

    // Verify signature
    $validSignature = base64url_encode(
        hash_hmac('sha256', "$header.$payload", $secret, true)
    );

    if (!hash_equals($validSignature, $signature)) {
        return false;
    }

    $decoded = json_decode(base64url_decode($payload), true);
    if (!$decoded) {
        return false;
    }

    // Require an expiry, do not just honour one when present. A token carrying
    // no `exp` used to verify forever. Minting one needs JWT_SECRET so this was
    // not directly exploitable, but it meant a token that did leak never aged
    // out. app/lib/auth.ts:42 already treats a missing or non-numeric `exp` as
    // expired, so every token the login page issues in practice carries one -
    // this makes the API agree with the client instead of being laxer than it.
    if (!isset($decoded['exp']) || !is_numeric($decoded['exp']) || $decoded['exp'] < time()) {
        return false;
    }

    return $decoded;
}

function createToken($user) {
    $payload = [
        'sub' => $user['id'],
        'username' => $user['username'],
        'display_name' => $user['display_name'],
        'role' => $user['role'],
        'iat' => time(),
        'exp' => time() + (24 * 60 * 60), // 24 hours
    ];
    return jwt_encode($payload, JWT_SECRET);
}
