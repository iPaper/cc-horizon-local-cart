<?php
$url = 'https://cdn.ipaper.io/assets/sample/feed.xml';

$xml = file_get_contents($url);

if ($xml === false) {
    http_response_code(500);
    echo 'Failed to fetch feed';
    exit;
}

header('Content-Type: application/xml');
header('Access-Control-Allow-Origin: *');
echo $xml;