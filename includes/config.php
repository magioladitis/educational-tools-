<?php
/**
 * Shared project configuration.
 * Keep site-wide labels and metadata in one place.
 */

// Keep date/time behaviour deterministic across hosting environments.
// The new sites.sch.gr environment does not define date.timezone globally.
date_default_timezone_set('Europe/Athens');
if (!defined('EDU_TOOLS_NAME')) {
    define('EDU_TOOLS_NAME', 'Εργαλειοθήκη Εκπαιδευτικού');
}
if (!defined('EDU_TOOLS_HOME')) {
    define('EDU_TOOLS_HOME', 'ergaleia.php');
}
if (!defined('EDU_TOOLS_AUTHOR')) {
    define('EDU_TOOLS_AUTHOR', 'Μάριος Μαγιολαδίτης');
}
if (!defined('EDU_TOOLS_AUTHOR_ROLES')) {
    define('EDU_TOOLS_AUTHOR_ROLES', 'ΠΕ03, ΠΕ86');
}
if (!defined('EDU_TOOLS_CONTACT_EMAIL')) {
    define('EDU_TOOLS_CONTACT_EMAIL', 'magioladitis@gmail.com');
}
if (!defined('EDU_TOOLS_PUBLIC_URL')) {
    define('EDU_TOOLS_PUBLIC_URL', 'https://mmagiolad.sites.sch.gr/ergaleia.php');
}
if (!defined('EDU_TOOLS_YEAR')) {
    define('EDU_TOOLS_YEAR', '2026');
}

if (!defined('EDU_TOOLS_VERSION')) {
    // Read the same small static file imported by the service worker. Never execute it in PHP.
    $eduVersionSource = @file_get_contents(dirname(__DIR__) . '/version.js');
    if (preg_match("~^self[.]EDU_TOOLS_VERSION = '([0-9]+[.][0-9]+[.][0-9]+)';$~D", trim((string)$eduVersionSource), $eduVersionParts)) {
        define('EDU_TOOLS_VERSION', $eduVersionParts[1]);
    } else {
        define('EDU_TOOLS_VERSION', 'unknown');
        error_log('[edu-version] Missing or invalid version.js');
    }
    unset($eduVersionSource, $eduVersionParts);
}
if (!function_exists('edu_asset_url')) {
    function edu_asset_url($path)
    {
        $path = (string) $path;
        $version = EDU_TOOLS_VERSION;

        // Keep the release version, but also include the actual local asset
        // modification time so changed JS/CSS can never reuse a stale URL.
        $urlPath = parse_url($path, PHP_URL_PATH);
        if (is_string($urlPath) && $urlPath !== '' && !preg_match('~^(?:https?:)?//~i', $urlPath)) {
            $relativePath = ltrim(str_replace('\\', '/', $urlPath), '/');
            if ($relativePath !== '' && strpos($relativePath, '../') === false) {
                $localPath = dirname(__DIR__) . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
                if (is_file($localPath)) {
                    $mtime = @filemtime($localPath);
                    if ($mtime !== false) $version .= '-' . (string) $mtime;
                }
            }
        }

        $sep = (strpos($path, '?') === false) ? '?' : '&';
        return $path . $sep . 'v=' . rawurlencode($version);
    }
}
