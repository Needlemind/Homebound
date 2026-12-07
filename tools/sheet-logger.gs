// HOMEBOUND play log: the receiving end, for a Google Sheet.
// 1. In your Google Sheet: Extensions > Apps Script. Delete what's there, paste all of this, save.
// 2. Deploy > New deployment > type: Web app. Execute as: Me. Who has access: Anyone. Deploy, and allow it.
// (after any edit: Deploy > Manage deployments > pencil > Version: New version > Deploy)
// 3. Copy the web app URL (it ends in /exec) into telemetry.js, as LOG_URL.
// Each event the game sends becomes one row on a tab called "log". Nothing personal is ever sent: a random
// player code, a session code, and the game's own numbers.
const HEAD = ['received', 'player', 'session', 'version', 't (secs)', 'event', 'level', 'stage', 'x', 'y', 'details'];
function sheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sh = book.getSheetByName('log') || book.insertSheet('log');
  if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}
// open the /exec address in a browser: it writes one test row, so you can check the deployment works
function doGet() {
  sheet().appendRow([new Date(), 'TEST', 'browser', '', '', 'deploy_test', '', '', '', '', 'delete me']);
  return ContentService.createTextOutput('HOMEBOUND log is working: a test row has been written.');
}
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.tryLock(10000);
  try {
    const sh = sheet();
    const o = JSON.parse(e.postData.contents), now = new Date();
    const rows = (o.ev || []).slice(0, 200).map(ev => {
      const { t, e: name, lv, st, x, y, ...rest } = ev;
      return [now, String(o.pid).slice(0, 12), String(o.sid).slice(0, 12), String(o.v).slice(0, 10),
              t ?? '', String(name).slice(0, 20), lv ?? '', st ?? '', x ?? '', y ?? '', JSON.stringify(rest).slice(0, 2000)];
    });
    if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEAD.length).setValues(rows);
  } catch (err) {
    // a bad post: ignore it
  } finally { lock.releaseLock(); }
  return ContentService.createTextOutput('ok');
}
