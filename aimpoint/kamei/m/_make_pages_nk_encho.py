"""のり子さん（大原則子さん）へ：12/24 みのりさんへの続けるご提案の音声（1本）のページ。2026-12-23 さとぴー依頼。
記録は _mendan_audio.gs（v2）へ：人＝「則子さん 続ける提案」、日＝1。ノートは送信表の「1億達成ノート」タブ。
音声 mp3/vl21g3nn7fbm.mp3 と .json はウィルが作る（台本は個別コンサルの noriko/encho_audio_script.txt）。"""
import re
from pathlib import Path
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"
KEY = "vl21g3nn7fbm"
TITLE = "売り込まない人ほど、続けてもらえる"
QS = ["始める前のみのりさんは、どんな様子でしたか？ ひとことで書くと？",
      "続ける形の1枚（期間・回数・内容・金額・お支払いの方法）で、もう決まっているところと、まだ決まっていないところは？",
      "6つのステップの中で、いちばん言いにくそうなのはどれですか？",
      "「続けるご提案は売り込みではない」は、今「情報で知っている」「体で知っている」のどちらに近いですか？",
      "声に出して読んでみて、口が詰まったのはどこでしたか？"]
LINES = [("切り出し", "残りの25分ほど、これからのことを一緒に考える時間をもらってもいいですか。最後に、この先も一緒に進める形もお見せしますね。今日その場で決めなくても大丈夫です。"),
         ("ステップ1　昔話", "始めたばかりの頃のこと、覚えていますか。あの頃は、どんな毎日でしたか。／今と比べると、何がいちばん変わりましたか。"),
         ("ステップ2　頭で？体で？", "さっき言ってくれた変化は、頭で分かった感じですか。それとも、体で分かった感じですか。"),
         ("ステップ3　まだ残っていること", "逆に、まだ気になっていることは、ありますか。これから、叶えたいことは、ありますか。（心の中で、不・未・無・非）"),
         ("ステップ4　3か月後の朝", "この先3か月、今の流れのまま進んだら、どうなっていたいですか。その朝、お部屋はどんな明るさですか。"),
         ("ステップ5　1枚を見せる", "今お話ししてくださった3か月後に向けて、このまま続けていく方向で、考えてみるのはどうですか。"),
         ("ステップ6　気持ちを聞いて待つ", "ここまで見てもらって、今の時点で、どう感じていますか。どうしたいなと思いますか。")]
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
h = Path(__file__).with_name("_template_rm.html").read_text(encoding="utf-8")
rep = {
 "<title>{{NAME}}さんへ 予習音声 {{N}}本目「{{TITLE}}」": "<title>のり子さんへ 12月24日のための音声「{{TITLE}}」",
 "{{NAME}}さんへ<br>1月6日のロードマップ作成会まで、{{SUB}}の予習音声": "のり子さんへ<br>12月24日のみのりさんとのZoomのための音声",
 'aria-label="1億達成ノート"': 'aria-label="ひとことノート"',
 "1億達成ノートを開く": "ひとことノートを開く", "1億達成ノートを閉じる": "ひとことノートを閉じる",
 "<h2>1億達成ノート　{{N}}本目</h2>": "<h2>ひとことノート</h2>",
 "分からないこと・1月6日に聞きたいことメモ": "三浦に聞いてみたいこと・相談したいことメモ",
 "分からなかったこと、当日聞いてみたいこと": "分からなかったこと、相談したいこと",
 "お送りいただきありがとうございます。1月6日の地図づくりの材料にします。": "お送りいただきありがとうございます。三浦が読ませていただきます。",
 '<p class="meet">ロードマップ作成会：<b>{{MEET}}</b>（2時間）</p>': '<p class="meet">みのりさんとのZoom：<b>12月24日（木）10:00〜</b>（最後の25分で使います）</p>',
 "数字はすべて例で、同じ結果をお約束するものではありません。": "",
}
for a, b in rep.items():
    assert a in h, a; h = h.replace(a, b)
lines_html = '  <section class="qbox" aria-label="当日使う言葉">\n    <h2>当日使う言葉（付せんに1枚ずつ）</h2>\n' + "\n".join(
    f'    <p class="hint"><b>{esc(t)}</b><br>{esc(l)}</p>' for t, l in LINES) + '\n  </section>\n'
h = h.replace('  <section class="qbox nb"', lines_html + '  <section class="qbox nb"', 1)
qh = "\n".join(f'      <label class="ql" for="a{i}">{i}. {esc(q)}</label>\n      <input class="a" id="a{i}" type="text" autocomplete="off">' for i, q in enumerate(QS, 1))
for k, v in {"{{QS}}": qh, "{{NAME}}": "のり子", "{{NN}}": "01", "{{N}}": "1", "{{CD}}": "12月24日（木）10:00のZoomの前に",
             "{{TITLE}}": esc(TITLE), "{{KEY}}": KEY, "{{MP3}}": KEY, "{{V}}": "1", "{{PID}}": "則子さん 続ける提案",
             "{{SUB}}": "", "{{SPAN}}": "約11分", "{{LOG_URL}}": LOG_URL, "{{MEET}}": ""}.items():
    h = h.replace(k, v)
assert not re.search(r"\{\{[A-Z]", h)
d = Path(__file__).parent / KEY; d.mkdir(exist_ok=True)
(d / "index.html").write_text(h, encoding="utf-8")
print(f"https://aimpoint.co.jp/kamei/m/{KEY}/")
