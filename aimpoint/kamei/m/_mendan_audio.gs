// ===== 面談前の専用音声（面談を予約した方へ、面談の日まで毎朝3分）=====
// 1つのスクリプトで3つの仕事をする（2026-12-07 さとぴー「16日まで毎日配信してよ」）
//   1) 送信表の行を、決めた日時にメールで送る（10分ごとに見る）。「送ってOK」にチェックがある行だけ。送ったら「状態」に日時を書く。
//   2) ページ（aimpoint.co.jp/kamei/m/<KEY>/）から、開いた・聞いた・質問を受け取って「記録」に書く。
//   3) 「今日の質問」に返事が来たら、その場でさとぴー（このスクリプトを動かしている本人）にメールで知らせる。
// 使い方（ウィル）：新しい Apps Script「面談前の専用音声」に貼る → スクリプトのプロパティ SS_ID に送信表のスプレッドシートIDを入れる
//   → setup() を1回 → デプロイ（ウェブアプリ・実行＝自分・アクセス＝全員）→ URL を _make_pages.py の LOG_URL に入れてページを作り直す。
// 止めるとき：送信表の「送ってOK」のチェックを外す（その行は送られない）。全部止めるなら stopAll()。
var TZ = 'Asia/Tokyo';
var SEND = '送信表', REC = '記録', QS = '質問', NOTE = '1億達成ノート';
var NOTE_HEAD = ['送った日時', '人', '本', 'KEY', '問1', '問2', '問3', '問4', '問5', 'メモ', 'テスト'];
// 送信表の列：A人 B日 C送る日時 D宛先 E件名 F本文 G音声ページ H送ってOK I状態
function ss_() { return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SS_ID')); }
function sh_(n, head) {
  var ss = ss_(), s = ss.getSheetByName(n);
  if (!s) { s = ss.insertSheet(n); if (head) { s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold'); s.setFrozenRows(1); } }
  return s;
}
function setup() {
  sh_(REC, ['受けた日時', '人', '日', '種類', '一番先まで(秒)', '長さ(秒)', '聞いた秒', 'LINE内', '端末', 'テスト']);
  sh_(QS, ['受けた日時', '人', '日', '書いてくれたこと']);
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('sendDue').timeBased().everyMinutes(10).create();
}
function stopAll() { ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); }); }

function sendDue() {
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) return;
  try {
    var s = ss_().getSheetByName(SEND), v = s.getDataRange().getValues(), now = new Date();
    for (var r = 1; r < v.length; r++) {
      var row = v[r], when = when_(row[2]), to = String(row[3]).trim(), ok = row[7] === true, done = String(row[8]).trim();
      if (!ok || done || !to || !(when instanceof Date) || when > now) continue;
      if (now - when > 6 * 3600 * 1000) { s.getRange(r + 1, 9).setValue('送らなかった（6時間以上過ぎていた）'); continue; }
      GmailApp.sendEmail(to, String(row[4]), String(row[5]), { name: 'ありがとうグループ 三浦' });
      s.getRange(r + 1, 9).setValue('送った ' + Utilities.formatDate(now, TZ, 'M/d HH:mm'));
    }
  } finally { lock.releaseLock(); }
}

// 送る日時は、日付の値でも「2026/12/09 07:00」の文字でも読めるようにする（日本時間）
function when_(x) {
  if (x instanceof Date) return x;
  var m = String(x).match(/(\d{4})\D(\d{1,2})\D(\d{1,2})\D+(\d{1,2}):(\d{2})/);
  return m ? new Date(m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + 'T' + ('0' + m[4]).slice(-2) + ':' + m[5] + ':00+09:00') : null;
}

function doPost(e) {
  try {
    var o = JSON.parse(e.postData.contents || '{}'), at = Utilities.formatDate(new Date(), TZ, 'yyyy/MM/dd HH:mm:ss');
    var p = String(o.p || '').slice(0, 40), day = Number(o.day) || 0;
    if (o.t === 'note') {   // 12/19 寺本さん・毛利さん（1/6 ロードマップ作成会）の「1億達成ノート」：問い5つ＋メモ
      var a = (o.a || []).slice(0, 5).map(function (x) { return String(x || '').slice(0, 1000); });
      while (a.length < 5) a.push('');
      var memo = String(o.memo || '').slice(0, 3000);
      sh_(NOTE, NOTE_HEAD).appendRow([at, p, day, String(o.key || '').slice(0, 20)].concat(a, [memo, o.st ? 'テスト' : '']));
      if (!o.st) MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '【1億達成ノート】' + p + ' から届きました（' + day + '本目）',
        a.map(function (x, i) { return '問' + (i + 1) + '：' + x; }).join('\n') + '\n\nメモ：' + memo + '\n\n（1/6 ロードマップ作成会の予習音声のページから。送信表の「1億達成ノート」タブにも入っています）');
    } else if (o.t === 'q') {
      var text = String(o.text || '').slice(0, 2000);
      sh_(QS).appendRow([at, p, day, text]);
      if (!o.st) MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '【面談前の音声】' + p + ' さんから質問が届きました（' + day + '日目）',
        text + '\n\n（面談前の専用音声のページ「今日の質問」から。返事は面談でお話しする形でも、メールでも大丈夫です）');
    } else {
      sh_(REC).appendRow([at, p, day, o.t === 'listen' ? '聞いた' : '開いた', o.max || '', o.dur || '', o.add || '', o.ua === 'line' ? 'LINE' : '', String(o.d || '').slice(0, 20), o.st ? 'テスト' : '']);
    }
  } catch (err) {}
  return ContentService.createTextOutput('ok');
}
function doGet() { return ContentService.createTextOutput('ok'); }
