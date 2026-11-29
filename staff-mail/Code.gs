/**
 * スタッフのメールアドレス受付係（案件共有用）
 * スプレッドシート「スタッフのメールアドレス（案件共有用）」で「拡張機能 → Apps Script」を開き、
 * このファイルの中身をそのまま貼り付けて、
 * 「デプロイ → 新しいデプロイ → ウェブアプリ（実行ユーザー: 自分 / アクセスできるユーザー: 全員）」で公開する。
 * 受け付けるだけで、一覧を外へ返す入口はありません。
 */
var SHEET_NAME = '回答';
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function doPost(e) {
  var p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true }); // ボット対策（人には見えない欄）

  var store = clean_(p.store, 60);
  var name = clean_(p.name, 50);
  var email = String(p.email || '').trim().toLowerCase().slice(0, 254);
  if (!store) return json_({ ok: false, error: '所属の店舗名を入れてください。' });
  if (!name) return json_({ ok: false, error: 'お名前を入れてください。' });
  if (!EMAIL_RE.test(email)) return json_({ ok: false, error: 'メールアドレスの形を確かめてください。' });

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
    if (!sh) return json_({ ok: false, error: '受付の準備ができていません。' });
    var now = new Date();
    var last = sh.getLastRow();
    var emails = last > 1 ? sh.getRange(2, 3, last - 1, 1).getValues() : [];
    for (var i = 0; i < emails.length; i++) {
      if (String(emails[i][0]).toLowerCase() === email) {
        var row = i + 2;
        keepOld_(sh, row, now); // 上書きの前に、いまの値を「上書き履歴」タブに残す
        sh.getRange(row, 1, 1, 2).setValues([[safe_(store), safe_(name)]]);
        sh.getRange(row, 5).setValue(now);
        return json_({ ok: true, updated: true });
      }
    }
    sh.appendRow([safe_(store), safe_(name), safe_(email), now, now]);
    return json_({ ok: true, updated: false });
  } finally {
    lock.releaseLock();
  }
}

// 上書きの前の行（店舗名・名前・メール・最初の登録日時・最後の更新日時）を「上書き履歴」タブに1行足す。
// タブがなければ作る。元のタブの行は消さない。
var HIST_NAME = '上書き履歴';
var HIST_HEAD = ['上書きした日時', '元の行', '前の店舗名', '前の名前', 'メール', '最初の登録日時', '前の更新日時'];
function keepOld_(sh, row, now) {
  var ss = sh.getParent();
  var h = ss.getSheetByName(HIST_NAME);
  if (!h) {
    h = ss.insertSheet(HIST_NAME);
    h.getRange(1, 1, 1, HIST_HEAD.length).setValues([HIST_HEAD]).setFontWeight('bold');
    h.setFrozenRows(1);
  }
  var old = sh.getRange(row, 1, 1, 5).getValues()[0];
  h.appendRow([now, row].concat(old.map(function (v) { return typeof v === 'string' ? safe_(v) : v; })));
}

// 全角の空白をそろえ、前後の空白を取る
function clean_(v, max) {
  return String(v || '').replace(/　/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

// 先頭が = + - @ の入力を数式として扱わせない
function safe_(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
