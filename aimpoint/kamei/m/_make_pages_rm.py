"""寺本さん・毛利さん専用 1/6 ロードマップ作成会までの予習音声（12/19〜1/6 毎朝7時・全19本）のページ。2026-12-18 個別相談で決定。
音声は2人共通：mp3 は寺本さんの KEY の名前（mp3/<寺本KEY>.mp3 と .json）で1つだけ置き、毛利さんのページも同じ mp3 を鳴らす。
記録は _mendan_audio.gs（v2）へ：人＝「寺本さん」「毛利さん」、日＝本の番号。ノートは送信表の「1億達成ノート」タブ。
使い方: python3 _make_pages_rm.py <本> …（その本の2ページだけ作る）。台本・音声は ~/claude/ever-offer/kamei-audio/roadmap0106/"""
import sys
from pathlib import Path
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"
MEET = "1月6日（水）19:30〜21:30"
# 本: (タイトル, 寺本KEY, 毛利KEY, あと何日, 問い5つ, ?v=)
DAYS = {
 1: ("地図の1ページ目はトイレ", "sr7guhg4zkt2", "ip4jj74fpckm", "あと18日", [
     "昨日の個別相談で、いちばん印象に残った話は何でしたか？",
     "1月6日の会が終わったとき、どんな気持ちになっていたら「出てよかった」と思えますか？",
     "今回のお話は、どなたのために考えていますか？（ご自身・ご家族・ほかの方）",
     "エアコンクリーニングの仕事のことは、今「情報で知っている」「体で知っている」のどちらに近いですか？",
     "今日トイレで10秒見てみて、何を感じましたか？"], 1),
 2: ("家族より先に自分を満たせ", "50ns5812golh", "8oxt1qz00kx6", "あと17日", [
     "今回のお話が形になったとき、あなた自身はいちばん何がうれしいですか？",
     "最近、自分のコップが満たされたと感じたのは、どんな時でしたか？",
     "最近イラッとしたこと、モヤモヤしたことを1つ書くと？",
     "今日、自分のためだけの10分で何をしましたか？体のどこがゆるみましたか？",
     "好奇心がわくのは、どんなことですか？"], 1),
 3: ("1年目は稼がなくていい", "2yxbm7xb9lca", "khjtq4bg7myk", "あと16日", [
     "これまでの人生で、最初は芽が出なかったのに続けたら育ったものは何ですか？",
     "もし始めるなら、1年目の箱に何を入れたいですか？",
     "3年目に、どんな景色を見ていたいですか？",
     "立ち上げや商売で、体で知っている大変さは何ですか？",
     "1年目を「育てる年」と考えると、気持ちはどう変わりましたか？"], 1),
}
TPL = Path(__file__).with_name("_template_rm.html").read_text(encoding="utf-8")
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
for n in map(int, sys.argv[1:]):
    title, kt, km, cd, qs, v = DAYS[n]
    qh = "\n".join(f'      <label class="ql" for="a{i}">{i}. {esc(q)}</label>\n      <input class="a" id="a{i}" type="text" autocomplete="off">' for i, q in enumerate(qs, 1))
    for name, key in (("寺本", kt), ("毛利", km)):
        h = TPL
        for k, val in {"{{QS}}": qh, "{{NAME}}": name, "{{MEET}}": esc(MEET), "{{NN}}": f"{n:02d}", "{{N}}": str(n),
                       "{{CD}}": f"1月6日のロードマップ作成会まで {cd}", "{{TITLE}}": esc(title), "{{KEY}}": key, "{{MP3}}": kt, "{{V}}": str(v),
                       "{{PID}}": f"{name}さん", "{{SUB}}": "毎朝", "{{SPAN}}": "朝の5分", "{{LOG_URL}}": LOG_URL}.items():
            h = h.replace(k, val)
        import re; assert not re.search(r"\{\{[A-Z]", h), re.search(r"\{\{[A-Z]+", h)
        d = Path(__file__).parent / key; d.mkdir(exist_ok=True)
        (d / "index.html").write_text(h, encoding="utf-8")
        print(n, name, f"https://aimpoint.co.jp/kamei/m/{key}/")
