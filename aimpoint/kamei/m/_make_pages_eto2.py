"""江藤さん 面談のあと（12/21〜12/24朝）4日間の音声ページ。2026-12-21 さとぴー「江藤さんに今日から24日まで音声を配信して。
音声の記録を取れること。復習ボタンをつけること。学んだことを入力させる欄もつけて、送信ボタンはその入力欄に記載しないと送信されない設定に」
_template.html を元に、次を足す／替える：
  ・「今日学んだこと」の欄（必須）。書くまで「三浦に送る」ボタンは押せない。今日の質問の答え（任意）も一緒に送る（_mendan_audio.gs の t:'q' → 「質問」タブ＋さとぴーへメール）
  ・「復習する」ボタン：今日の要点3つ＋最初からもう一度聞く＋前の日の音声へのリンク。押したら「記録」タブに 開いた（端末の欄に「復習」）で残る
  ・聞いた記録はこれまでと同じ（_mendan_audio.gs の 記録 タブ、人＝eto-1224）
使い方: python3 _make_pages_eto2.py"""
from pathlib import Path
import html, json
H = Path(__file__).parent
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"
PID, NAME, MEET = "eto-1224", "江藤", "12月24日（木）9:30〜（2時間ほど・Zoom）"
DAYS = [
 ("2k3z7i5eyh0s", "24日のロードマップ作成会まであと3日", "不安は、胸が先に知っている",
  "今日、気持ちが揺れた場面はありましたか？　そのとき体のどこが反応したか、ひとことで。",
  ["不安やこわさは、先に胸に反応が出る。怒りは頭に出る（「頭にくる」）。",
   "心の中の報知器は、トーストを焦がしただけでも鳴る。危なくなくても鳴るのが「防衛反応」。",
   "気持ちが揺れたら、目をつぶって体を見に行く。運転中は、車を停めてから思い出す。"]),
 ("m8kab8h73t2l", "24日のロードマップ作成会まであと2日", "臆病な自分を、クビにするな",
  "報知器が鳴った場面で、心の中で「守ってくれてありがとう。でも、今は大丈夫」と言えましたか？",
  ["臆病な自分は、子どものころから守ってくれたボディーガード。",
   "でも地図が30年前のままのカーナビ。大人の今は、失敗しても誰にもたたかれない。",
   "追い出さずに「ありがとう、今は大丈夫」と言って、後ろの席に座ってもらう。"]),
 ("vx3ryhomg4y5", "24日のロードマップ作成会まであと1日", "黙っている人は、地図に載らない",
  "江藤さんの行き先を、「いつまでに・どこで・だれが・どんな顔をしているか」の1行で書いてみてください。",
  ["「どこかで会おうね」では会えない。日時と場所が決まって、はじめて会える。",
   "言葉にしないものは、存在しないのと同じ。夢も、いつ・どこ・どんな場面まで言葉にする。",
   "うれしい場面を思い浮かべて胸を見に行く。あたたかければ、その行き先は本物。"]),
 ("gdcwfzex30ns", "今日はロードマップ作成会の日です", "困りごとは、宝の地図",
  "江藤さんが、いちばん解決してあげたい「だれかの困りごと」は何ですか？",
  ["事業とは、だれかの困りごとを解決すること。応援されて、お金はあとからついてくる。",
   "小屋の片付けも、トイレそうじも、困りごとが解決した時に「ありがとう」が生まれる。",
   "今日9:30〜の作成会：ノートとペン、体の反応のメモ、行き先の1行を手元に。"]),
]
TPL = (H / "_template.html").read_text(encoding="utf-8")
CSS = """
.qbox label{display:block;margin:12px 0 6px;font-size:15px;font-weight:700}
.qbox label small{color:var(--muted);font-weight:400}
.qbox .req{color:#ffb4b4;font-size:13px;margin-left:6px}
.qbox .hint{margin:8px 0 0;font-size:13px;color:var(--muted)}
.rev{margin:18px 0 0}
.rev>button{width:100%;padding:13px;border:1px solid var(--blue);border-radius:999px;background:rgba(6,22,48,.9);color:var(--text);font:inherit;font-weight:700;font-size:17px;cursor:pointer}
.revbox{display:none;margin-top:12px;padding:16px;border:1px solid var(--line);border-radius:14px;background:rgba(2,14,32,.72)}
.revbox.on{display:block}
.revbox h2{margin:0 0 8px;font-size:17px;color:var(--blue)}
.revbox ol{margin:0 0 12px;padding-left:1.3em;font-size:16px;line-height:1.7}
.revbox .again{width:100%;padding:11px;border:0;border-radius:999px;background:linear-gradient(90deg,var(--blue2),var(--blue));color:#fff;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
.revbox ul{list-style:none;margin:12px 0 0;padding:0;font-size:15px}
.revbox li{padding:6px 0;border-top:1px solid rgba(47,184,255,.15)}
.revbox a{color:var(--text)}
"""
def esc(s): return html.escape(s, quote=True)
n = 0
for i, (key, cd, title, q, pts) in enumerate(DAYS, 1):
    h = TPL.replace("</style>", CSS + "</style>")
    h = h.replace("面談の日まで、{{SUB}}の音声", "24日のロードマップ作成会まで、毎日の音声")
    # 今日の質問の欄 → 今日学んだこと（必須）＋今日の質問（任意）
    old_q = h[h.index('<section class="qbox"'):h.index('</section>') + len('</section>')]
    prev = "".join(f'<li><a href="../{k}/">DAY {j:02d}「{esc(t)}」</a></li>' for j, (k, _, t, _, _) in enumerate(DAYS[:i - 1], 1))
    rev = f'''<div class="rev"><button id="rv1" type="button">復習する</button>
    <div class="revbox" id="rvb"><h2>今日の要点</h2><ol>{"".join(f"<li>{esc(p)}</li>" for p in pts)}</ol>
    <button class="again" id="rv2" type="button">最初からもう一度聞く</button>{'<ul><li>前の日の音声も聞き直せます</li>' + prev + '</ul>' if prev else ''}</div></div>'''
    new_q = f'''{rev}
  <section class="qbox" aria-label="今日学んだこと">
    <h2>今日学んだこと</h2>
    <label for="qt">聞いて学んだこと・気づいたこと<span class="req">（必須）</span></label>
    <textarea id="qt" placeholder="ひとことで大丈夫です（三浦だけが読みます）"></textarea>
    <label for="qa">今日の質問 <small>（任意）</small></label>
    <p class="q">{esc(q)}</p>
    <textarea id="qa" placeholder="浮かんだことを、ひとことだけ"></textarea>
    <button id="qs" type="button" disabled>三浦に送る</button>
    <p class="hint" id="qh">「学んだこと」を書くと、送れるようになります。</p>
    <p class="ok" id="qok">お送りいただきありがとうございます。24日の作成会までに、しっかり読ませていただきます。</p>
    <p class="meet">ロードマップ作成会：<b>{{{{MEET}}}}</b></p>
  </section>'''
    h = h.replace(old_q, new_q)
    # 送信：学んだことが空なら押せない・送らない。復習ボタンの記録。
    old_js = h[h.index("var qt=document.getElementById('qt')"):h.index("})();\n</script>")]
    new_js = """var qt=document.getElementById('qt'),qa=document.getElementById('qa'),qb=document.getElementById('qs'),qok=document.getElementById('qok'),qh=document.getElementById('qh');
function chk(){var ok=qt.value.trim().length>0;qb.disabled=!ok;qh.style.display=ok?'none':'block'}
qt.addEventListener('input',chk);chk();
qb.onclick=function(){var v=qt.value.trim();if(!v){chk();qt.focus();return}var ans=qa.value.trim();qb.disabled=true;
 post({t:'q',text:('【今日学んだこと】'+v+'\\n【今日の質問】'+QQ+'\\n【答え】'+(ans||'（なし）')).slice(0,2000)});
 qok.style.display='block';qt.value='';qa.value='';setTimeout(chk,3000)};
var rb=document.getElementById('rvb');
document.getElementById('rv1').onclick=function(){var on=!rb.classList.contains('on');rb.classList.toggle('on',on);if(on)post({t:'open',rev:1})};
document.getElementById('rv2').onclick=function(){a.currentTime=0;a.play();post({t:'open',rev:2})};
"""
    h = h.replace(old_js, new_js)
    h = h.replace("o.st=staff?1:0;", "o.st=staff?1:0;if(o.rev){o.d=(o.rev===2?'復習で再生 ':'復習 ')+dev;delete o.rev}")
    h = h.replace("var URL='{{LOG_URL}}'", "var QQ=" + json.dumps(q, ensure_ascii=False) + ",URL='{{LOG_URL}}'")
    h = h.replace("（面談前の専用音声・_mendan_audio.gs）", "（江藤さん 面談のあとの音声・_mendan_audio.gs）")
    for k, v in {"{{NAME}}": NAME, "{{MEET}}": esc(MEET), "{{NN}}": f"{i:02d}", "{{N}}": str(i), "{{CD}}": esc(cd),
                 "{{TITLE}}": esc(title), "{{KEY}}": key, "{{PID}}": PID, "{{SUB}}": "毎日", "{{SPAN}}": "今日の4分", "{{LOG_URL}}": LOG_URL}.items():
        h = h.replace(k, v)
    assert h.count("{{") == 1, [l for l in h.split("\n") if "{{" in l][:3]
    (H / key).mkdir(exist_ok=True); (H / key / "index.html").write_text(h, encoding="utf-8"); n += 1
print(n, "pages")
