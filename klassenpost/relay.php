<?php
/* Klassenpost: Durchreiche. Legt verschlüsselte Päckchen ab, bis der andere Browser sie geholt hat, und löscht sie dann.
   Sie kennt weder Code noch Namen noch Text und schreibt keine Protokolle. Aufbau: im Kopf von assets/klassenpost.js.
   Einrichten: neben diese Datei gehört passwort.php mit  <?php return '…';  (Ergebnis von password_hash). Ohne sie bleibt alles aus.
   Aufrufe (a=): da · auf (Passwort) · tafel · gib · teil (Postamt an viele) · hol (POST: Liste angekommener Päckchen) · zu
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
declare(strict_types=1);
ini_set('display_errors', '0');
header('Cache-Control: no-store'); header('X-Content-Type-Options: nosniff'); header('Content-Type: text/plain; charset=utf-8');
const FRIST = 180;           // Sekunden ohne Lebenszeichen der Lehrkraft-Seite, dann wird der Raum gelöscht
const RAEUME = 8;            // so viele Stunden dürfen gleichzeitig laufen
const PAKET = 120000;        // größtes einzelnes Päckchen (Zeichen)
const STAPEL = 4000;         // so viele Päckchen dürfen höchstens in einem Raum warten

function halt(int $status): never { http_response_code($status); exit; }
function frage(string $k): string { $w = $_GET[$k] ?? ''; return is_string($w) ? $w : ''; }
function weg(string $o): void { foreach (glob("$o/*") ?: [] as $f) @unlink($f); @rmdir($o); }
function lies(int $max): string { $t = (string)file_get_contents('php://input', false, null, 0, $max + 1); if (strlen($t) > $max) halt(413); return $t; }
function lege(string $raum, string $an, string $text): void {
  static $i = 0;                           // laufende Nummer: ein Stapel behält seine Reihenfolge
  $n = "$raum/$an-" . sprintf('%.6f', microtime(true)) . '-' . sprintf('%04x', $i++ % 65536) . bin2hex(random_bytes(2));
  if (@file_put_contents("$n.neu", $text) === false || !@rename("$n.neu", "$n.p")) halt(503);
}

$hash = is_file(__DIR__ . '/passwort.php') ? include __DIR__ . '/passwort.php' : '';
if (!is_string($hash) || $hash === '') halt(503);
$a = frage('a');
if ($a === 'da') { echo 'ok'; exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') halt(405);

$daten = __DIR__ . '/daten';
if (!is_dir($daten)) @mkdir($daten, 0700);
if (!is_file("$daten/.htaccess")) @file_put_contents("$daten/.htaccess", "Require all denied\n");
$r = frage('r'); $b = frage('b'); $h = frage('h');
if (!preg_match('/^[0-9a-f]{32}$/D', $r) || ($b !== '' && !preg_match('/^[0-9a-f]{32}$/D', $b))) halt(400);
$raum = "$daten/$r";
clearstatcache();
foreach (glob("$daten/*", GLOB_ONLYDIR) ?: [] as $o) {
  $t = @filemtime("$o/lebt") ?: @filemtime($o);
  if ($t && time() - $t > FRIST) weg($o);
}

if ($a === 'auf') {
  if (!password_verify((string)($_SERVER['HTTP_X_PW'] ?? ''), $hash)) { sleep(2); halt(403); }
  if (!preg_match('/^[0-9a-f]{32}$/D', $h)) halt(400);
  if (is_dir($raum)) halt(409);
  if (count(glob("$daten/*", GLOB_ONLYDIR) ?: []) >= RAEUME) halt(429);
  $tafel = lies(PAKET);
  if (!@mkdir($raum, 0700)) halt(503);
  file_put_contents("$raum/hub", hash('sha256', $h)); touch("$raum/lebt"); file_put_contents("$raum/tafel", $tafel);
  echo 'ok'; exit;
}
if (!is_file("$raum/tafel")) { usleep(300000); halt(404); }
if ($a === 'tafel') { readfile("$raum/tafel"); exit; }

$hub = $h !== '' && hash_equals((string)@file_get_contents("$raum/hub"), hash('sha256', $h));
if ($a === 'zu') { if (!$hub) halt(403); weg($raum); echo 'ok'; exit; }
if ($a === 'gib') {                       // Schüler an das Postamt
  $t = lies(PAKET); if (count(glob("$raum/*.p") ?: []) > STAPEL) halt(429);
  lege($raum, 'amt', $t); echo 'ok'; exit;
}
if ($a === 'teil') {                      // Postamt an ein oder viele Postfächer: [{b, t}, …]
  if (!$hub) halt(403);
  $l = json_decode(lies(4000000), true); if (!is_array($l)) halt(400);
  foreach ($l as $x) if (is_array($x) && is_string($x['b'] ?? null) && is_string($x['t'] ?? null) && preg_match('/^[0-9a-f]{32}$/D', $x['b'])) lege($raum, $x['b'], $x['t']);
  echo 'ok'; exit;
}
if ($a === 'hol') {                       // erst Angekommenes löschen, dann alles Wartende ausgeben
  if ($b === '') { if (!$hub) halt(403); touch("$raum/lebt"); }
  $wer = $b === '' ? 'amt' : $b;
  $da = json_decode(lies(400000), true);
  if (is_array($da)) foreach ($da as $n) if (is_string($n) && preg_match('/^[0-9.]+-[0-9a-f]{8}$/D', $n)) @unlink("$raum/$wer-$n.p");
  $x = []; $summe = 0;
  foreach (glob("$raum/$wer-*.p") ?: [] as $f) {
    $t = @file_get_contents($f); if ($t === false) continue;
    $x[] = ['n' => substr(basename($f, '.p'), strlen($wer) + 1), 't' => $t];
    if (($summe += strlen($t)) > 3000000 || count($x) >= 300) break;
  }
  header('Content-Type: application/json'); echo json_encode($x); exit;
}
halt(400);
