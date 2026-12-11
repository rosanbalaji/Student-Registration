<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

// Override JSON header from config.php so browser renders HTML
header('Content-Type: text/html; charset=UTF-8');

function h(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

// Fetch all databases
$databases = $pdo->query('SHOW DATABASES')->fetchAll(PDO::FETCH_COLUMN);

$selectedDb = isset($_GET['db']) && in_array($_GET['db'], $databases, true)
    ? $_GET['db']
    : 'student_registration';

// Fetch tables in selected database
$tablesStmt = $pdo->query("SHOW TABLES FROM `{$selectedDb}`");
$tables = $tablesStmt->fetchAll(PDO::FETCH_COLUMN);

$selectedTable = isset($_GET['table']) && in_array($_GET['table'], $tables, true)
    ? $_GET['table']
    : ($tables[0] ?? null);

$activeTab = isset($_GET['tab']) && in_array($_GET['tab'], ['browse', 'structure', 'sql'], true)
    ? $_GET['tab']
    : 'browse';

$rows = [];
$columns = [];
$structure = [];
$sqlQuery = trim((string)($_POST['sql'] ?? ($_GET['sql'] ?? '')));
$sqlResult = null;
$sqlColumns = [];
$sqlError = '';

if ($selectedTable !== null) {
    $structure = $pdo->query("DESCRIBE `{$selectedDb}`.`{$selectedTable}`")->fetchAll();
    $rows = $pdo->query("SELECT * FROM `{$selectedDb}`.`{$selectedTable}` ORDER BY 1 DESC LIMIT 200")->fetchAll();
    if (!empty($rows)) {
        $columns = array_keys($rows[0]);
    } else {
        $columns = array_column($structure, 'Field');
    }

    if ($sqlQuery === '') {
        $sqlQuery = "SELECT * FROM `{$selectedDb}`.`{$selectedTable}` ORDER BY 1 DESC;";
    }
}

// Handle safe read-only SQL query execution in SQL tab
if ($_SERVER['REQUEST_METHOD'] === 'POST' && $activeTab === 'sql' && $sqlQuery !== '') {
    if (!preg_match('/^\s*(SELECT|SHOW|DESCRIBE|EXPLAIN)\b/i', $sqlQuery)) {
        $sqlError = 'Only read-only queries (SELECT, SHOW, DESCRIBE, EXPLAIN) are allowed in this viewer.';
    } else {
        try {
            $pdo->exec("USE `{$selectedDb}`");
            $stmt = $pdo->query($sqlQuery);
            $sqlResult = $stmt->fetchAll();
            if (!empty($sqlResult)) {
                $sqlColumns = array_keys($sqlResult[0]);
            }
        } catch (PDOException $e) {
            $sqlError = $e->getMessage();
        }
    }
}

$serverVersion = (string)$pdo->query('SELECT VERSION()')->fetchColumn();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PHP Database Viewer — <?php echo h($selectedDb); ?></title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #f3f5f9;
      color: #1e293b;
    }
    .topbar {
      background: #1e293b;
      color: #ffffff;
      padding: 12px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .topbar h1 { margin: 0; font-size: 16px; font-weight: 700; }
    .topbar .meta { font-size: 12px; color: #cbd5e1; }
    .topbar a {
      color: #93c5fd;
      text-decoration: none;
      font-size: 12px;
      font-weight: 600;
      margin-left: 12px;
    }
    .topbar a:hover { text-decoration: underline; }
    .layout {
      display: grid;
      grid-template-columns: 240px 1fr;
      min-height: calc(100vh - 48px);
    }
    @media (max-width: 768px) {
      .layout { grid-template-columns: 1fr; }
    }
    .sidebar {
      background: #ffffff;
      border-right: 1px solid #e2e8f0;
      padding: 16px;
    }
    .sidebar h2 {
      margin: 0 0 10px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #64748b;
    }
    .db-list, .table-list {
      list-style: none;
      margin: 0 0 18px;
      padding: 0;
    }
    .db-list li a, .table-list li a {
      display: block;
      padding: 7px 10px;
      border-radius: 8px;
      text-decoration: none;
      font-size: 13px;
      color: #334155;
    }
    .db-list li a:hover, .table-list li a:hover { background: #f1f5f9; }
    .db-list li a.active, .table-list li a.active {
      background: #eef2ff;
      color: #4338ca;
      font-weight: 600;
    }
    .main { padding: 20px; overflow-x: auto; }
    .tabs {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .tab {
      padding: 8px 14px;
      border-radius: 8px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      color: #334155;
    }
    .tab.active {
      background: #4f46e5;
      border-color: #4f46e5;
      color: #ffffff;
    }
    .card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.06);
    }
    .card-header {
      padding: 14px 18px;
      border-bottom: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .card-header strong { font-size: 14px; }
    .badge {
      background: #eef2ff;
      color: #4338ca;
      font-size: 12px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 999px;
    }
    .table-wrap { overflow-x: auto; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
      text-align: left;
    }
    th {
      background: #f8fafc;
      color: #475569;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      padding: 10px 14px;
      border-bottom: 1px solid #e2e8f0;
      white-space: nowrap;
    }
    td {
      padding: 10px 14px;
      border-bottom: 1px solid #f1f5f9;
      white-space: nowrap;
    }
    tr:hover td { background: #f8fafc; }
    .sql-box { padding: 18px; }
    textarea {
      width: 100%;
      min-height: 110px;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      font-family: Consolas, monospace;
      font-size: 13px;
    }
    button {
      margin-top: 10px;
      background: #4f46e5;
      color: #ffffff;
      border: 0;
      padding: 9px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #4338ca; }
    .err {
      margin-top: 12px;
      padding: 10px 14px;
      border-radius: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      font-size: 13px;
    }
  </style>
</head>
<body>
  <header class="topbar">
    <div>
      <h1>PHP Database Viewer (phpMyAdmin-style)</h1>
    </div>
    <div class="meta">
      Host: <?php echo h($dbHost . ':' . $dbPort); ?> · Engine: <?php echo h($serverVersion); ?>
      <a href="http://localhost:5173" target="_blank" rel="noreferrer">Open React App ↗</a>
    </div>
  </header>

  <div class="layout">
    <aside class="sidebar">
      <h2>Databases</h2>
      <ul class="db-list">
        <?php foreach ($databases as $db): ?>
          <li>
            <a
              href="?db=<?php echo urlencode((string)$db); ?>"
              class="<?php echo $db === $selectedDb ? 'active' : ''; ?>"
            >
              <?php echo h((string)$db); ?>
            </a>
          </li>
        <?php endforeach; ?>
      </ul>

      <h2>Tables in <?php echo h($selectedDb); ?></h2>
      <?php if (empty($tables)): ?>
        <p style="font-size: 12px; color: #64748b;">No tables found.</p>
      <?php else: ?>
        <ul class="table-list">
          <?php foreach ($tables as $tbl): ?>
            <li>
              <a
                href="?db=<?php echo urlencode($selectedDb); ?>&table=<?php echo urlencode((string)$tbl); ?>&tab=<?php echo urlencode($activeTab); ?>"
                class="<?php echo $tbl === $selectedTable ? 'active' : ''; ?>"
              >
                <?php echo h((string)$tbl); ?>
              </a>
            </li>
          <?php endforeach; ?>
        </ul>
      <?php endif; ?>
    </aside>

    <main class="main">
      <?php if ($selectedTable !== null): ?>
        <div class="tabs">
          <a
            class="tab <?php echo $activeTab === 'browse' ? 'active' : ''; ?>"
            href="?db=<?php echo urlencode($selectedDb); ?>&table=<?php echo urlencode($selectedTable); ?>&tab=browse"
          >Browse Data</a>
          <a
            class="tab <?php echo $activeTab === 'structure' ? 'active' : ''; ?>"
            href="?db=<?php echo urlencode($selectedDb); ?>&table=<?php echo urlencode($selectedTable); ?>&tab=structure"
          >Structure</a>
          <a
            class="tab <?php echo $activeTab === 'sql' ? 'active' : ''; ?>"
            href="?db=<?php echo urlencode($selectedDb); ?>&table=<?php echo urlencode($selectedTable); ?>&tab=sql"
          >SQL Query</a>
        </div>

        <?php if ($activeTab === 'browse'): ?>
          <div class="card">
            <div class="card-header">
              <strong><?php echo h($selectedDb . '.' . $selectedTable); ?></strong>
              <span class="badge"><?php echo count($rows); ?> rows</span>
            </div>
            <div class="table-wrap">
              <?php if (empty($rows)): ?>
                <p style="padding: 18px; font-size: 13px; color: #64748b;">This table has no rows yet.</p>
              <?php else: ?>
                <table>
                  <thead>
                    <tr>
                      <?php foreach ($columns as $col): ?>
                        <th><?php echo h((string)$col); ?></th>
                      <?php endforeach; ?>
                    </tr>
                  </thead>
                  <tbody>
                    <?php foreach ($rows as $row): ?>
                      <tr>
                        <?php foreach ($columns as $col): ?>
                          <td><?php echo h((string)($row[$col] ?? 'NULL')); ?></td>
                        <?php endforeach; ?>
                      </tr>
                    <?php endforeach; ?>
                  </tbody>
                </table>
              <?php endif; ?>
            </div>
          </div>
        <?php elseif ($activeTab === 'structure'): ?>
          <div class="card">
            <div class="card-header">
              <strong>Structure: <?php echo h($selectedDb . '.' . $selectedTable); ?></strong>
              <span class="badge"><?php echo count($structure); ?> columns</span>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Null</th>
                    <th>Key</th>
                    <th>Default</th>
                    <th>Extra</th>
                  </tr>
                </thead>
                <tbody>
                  <?php foreach ($structure as $col): ?>
                    <tr>
                      <td><strong><?php echo h((string)$col['Field']); ?></strong></td>
                      <td><?php echo h((string)$col['Type']); ?></td>
                      <td><?php echo h((string)$col['Null']); ?></td>
                      <td><?php echo h((string)$col['Key']); ?></td>
                      <td><?php echo h((string)($col['Default'] ?? 'NULL')); ?></td>
                      <td><?php echo h((string)$col['Extra']); ?></td>
                    </tr>
                  <?php endforeach; ?>
                </tbody>
              </table>
            </div>
          </div>
        <?php else: ?>
          <div class="card">
            <div class="card-header">
              <strong>Run SQL (Read-Only)</strong>
            </div>
            <div class="sql-box">
              <form method="post" action="?db=<?php echo urlencode($selectedDb); ?>&table=<?php echo urlencode($selectedTable); ?>&tab=sql">
                <textarea name="sql"><?php echo h($sqlQuery); ?></textarea>
                <br />
                <button type="submit">Run Query</button>
              </form>

              <?php if ($sqlError !== ''): ?>
                <div class="err"><?php echo h($sqlError); ?></div>
              <?php endif; ?>
            </div>

            <?php if (is_array($sqlResult)): ?>
              <div class="table-wrap" style="border-top: 1px solid #e2e8f0;">
                <?php if (empty($sqlResult)): ?>
                  <p style="padding: 18px; font-size: 13px; color: #64748b;">Query returned 0 rows.</p>
                <?php else: ?>
                  <table>
                    <thead>
                      <tr>
                        <?php foreach ($sqlColumns as $col): ?>
                          <th><?php echo h((string)$col); ?></th>
                        <?php endforeach; ?>
                      </tr>
                    </thead>
                    <tbody>
                      <?php foreach ($sqlResult as $row): ?>
                        <tr>
                          <?php foreach ($sqlColumns as $col): ?>
                            <td><?php echo h((string)($row[$col] ?? 'NULL')); ?></td>
                          <?php endforeach; ?>
                        </tr>
                      <?php endforeach; ?>
                    </tbody>
                  </table>
                <?php endif; ?>
              </div>
            <?php endif; ?>
          </div>
        <?php endif; ?>
      <?php else: ?>
        <div class="card">
          <div class="card-header"><strong>No table selected</strong></div>
        </div>
      <?php endif; ?>
    </main>
  </div>
</body>
</html>
