"""村上先生ルート 説明会前の音声8本（全員共通・名前なし）の人ごと・本ごとのページ。_make_pages_rm.py と同じ型（_template_rm.html）。
音声は共通：mp3/<mp3KEY>.mp3 と .json を3人のページで鳴らす。KEY は ~/claude/ever-offer/kamei-audio/murakami8/keys.json。
記録は _mendan_audio.gs（v2・送信表の「記録」「1億達成ノート」タブ）：人＝「味田さん」「古家さん」「矢嶌さん」「高橋さん」「渡邉さん」「千葉さん」「平井さん」「近藤さん」、日＝本の番号。
使い方: python3 _make_pages_mk.py <本> …（その本の、その人に届く分だけ作る）。台本・音声は ~/claude/ever-offer/kamei-audio/murakami8/"""
import sys, json, re
from pathlib import Path
W = Path.home() / "claude/ever-offer/kamei-audio/murakami8"
K = json.loads((W / "keys.json").read_text())
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"
V = 1
# 人: (説明会の日時, 本→カウントダウンの文)
PEOPLE = {
 "味田": ("12月20日（日）19:00〜（1時間ほど）", lambda n: "今夜19時から説明会です"),
 "古家": ("12月20日（日）19:00〜（1時間ほど）", lambda n: "今夜19時から説明会です"),
 "矢嶌": ("12月20日（日）19:00〜（1時間ほど）", lambda n: "今夜19時から説明会です"),
 "高橋": ("12月26日（土）20:00〜（1時間ほど）", lambda n: f"12月26日（土）20時の説明会まで あと{8 - n}日" if n < 8 else "今夜20時から説明会です"),
 "渡邉": ("12月26日（土）20:00〜（1時間ほど）", lambda n: f"12月26日（土）20時の説明会まで あと{8 - n}日" if n < 8 else "今夜20時から説明会です"),
 "千葉": ("12月26日（土）20:00〜（1時間ほど）", lambda n: f"12月26日（土）20時の説明会まで あと{8 - n}日" if n < 8 else "今夜20時から説明会です"),
 "平井": ("12月27日（日）15:00〜（1時間ほど）", lambda n: f"12月27日（日）15時の説明会まで あと{8 - n}日" if n < 8 else "本日15時から説明会です"),
 "近藤": ("日程は、これから一緒に決めさせてください", lambda n: "説明会の前にお届けしている音声です"),
}
TPL = Path(__file__).with_name("_template_rm.html").read_text(encoding="utf-8")
for a, b in {"予習音声 {{N}}本目": "説明会前の音声 {{N}}本目",
             "1月6日のロードマップ作成会まで、{{SUB}}の予習音声": "説明会の前にお届けする、{{SUB}}の音声",
             "分からないこと・1月6日に聞きたいことメモ": "分からないこと・説明会で聞きたいことメモ",
             "1月6日の地図づくりの材料にします。": "説明会で、あなたに合わせたお話をする材料にします。",
             "ロードマップ作成会：<b>{{MEET}}</b>（2時間）": "説明会：<b>{{MEET}}</b>"}.items():
    assert TPL.count(a) == 1, a
    TPL = TPL.replace(a, b)
assert "1月6日" not in TPL and "ロードマップ" not in TPL
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
for n in map(int, sys.argv[1:]):
    q = json.loads((W / f"qs_{n}.json").read_text(encoding="utf-8"))
    title, qs, mp3 = q["title"], q["qs"], K["mp3"][str(n)]
    assert (Path(__file__).parent / "mp3" / f"{mp3}.mp3").exists(), f"{n}本目の mp3 がまだない"
    qh = "\n".join(f'      <label class="ql" for="a{i}">{i}. {esc(x)}</label>\n      <input class="a" id="a{i}" type="text" autocomplete="off">' for i, x in enumerate(qs, 1))
    for name, (meet, cd) in PEOPLE.items():
        key = K[name].get(str(n))
        if not key: continue
        h = TPL
        for k, val in {"{{QS}}": qh, "{{NAME}}": name, "{{MEET}}": esc(meet), "{{NN}}": f"{n:02d}", "{{N}}": str(n),
                       "{{CD}}": esc(cd(n)), "{{TITLE}}": esc(title), "{{KEY}}": key, "{{MP3}}": mp3, "{{V}}": str(V),
                       "{{PID}}": f"{name}さん", "{{SUB}}": "毎朝", "{{SPAN}}": "朝の5分", "{{LOG_URL}}": LOG_URL}.items():
            h = h.replace(k, val)
        assert not re.search(r"\{\{[A-Z]", h)
        d = Path(__file__).parent / key; d.mkdir(exist_ok=True)
        (d / "index.html").write_text(h, encoding="utf-8")
        print(n, name, f"https://aimpoint.co.jp/kamei/m/{key}/")
