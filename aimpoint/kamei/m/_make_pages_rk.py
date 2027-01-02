"""村上先生ルート4人（渡邉・千葉・古家・平井）1/6 ロードマップ作成会の予習音声・名前なし共通版（全11本）の人ごとのページ。ひな形は _template_rm.html（12/26 の送り直しつき）。
音声は4人共通：mp3/<keys.json の mp3>.mp3 と .json。KEY と記録の「人」は ~/claude/ever-offer/kamei-audio/roadmap0106k/keys.json。
使い方: python3 _make_pages_rk.py <本> …"""
import sys, json, re
from pathlib import Path
W = Path.home() / "claude/ever-offer/kamei-audio/roadmap0106k"
K = json.loads((W / "keys.json").read_text(encoding="utf-8"))
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"
MEET, V = "1月6日（水）19:30〜21:30", 1
SPAN = {1: "朝の7分", 2: "朝の5分", 3: "朝の5分", 4: "朝の4分", 5: "朝の4分", 6: "朝の4分", 7: "朝の3分", 8: "朝の5分", 9: "朝の3分", 10: "朝の4分", 11: "朝の3分"}   # 本ごとの長さ
SPAN_ONLY = {("平井", 1): "夕方の7分"}   # 平井さんの1本目だけ 18時に届く（1/2 ジョンの依頼）
V_N = {11: 2}   # 音声を作り直した本は数字を上げる（古い音声が端末に残らないように）。11本目＝1/2 タイトル変更
MP3_ONLY = {("平井", 1): "036c3pc1lzct"}   # この人のこの本だけ別の mp3（12/26 平井さん版：説明会当日 12/27 18時に届く言い方。音声の作業場 roadmap0106k_hirai1）
TPL = Path(__file__).with_name("_template_rm.html").read_text(encoding="utf-8")
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
for n in map(int, sys.argv[1:]):
    q = json.loads((W / f"qs_{n}.json").read_text(encoding="utf-8")); mp3 = K["mp3"][str(n)]
    assert len(q["qs"]) == 5 and (Path(__file__).parent / "mp3" / f"{mp3}.mp3").exists()
    qh = "\n".join(f'      <label class="ql" for="a{i}">{i}. {esc(x["q"])}</label>\n      <input class="a" id="a{i}" type="text" autocomplete="off">'
                   + (f'\n      <details class="ans"><summary>答えを見る</summary><p>{esc(x["a"])}</p></details>' if x["a"] else "") for i, x in enumerate(q["qs"], 1))
    cd = f"1月6日のロードマップ作成会まで あと{11 - n}日" if n < 11 else "今日はロードマップ作成会の当日です（19:30から）"
    for name in ("渡邉", "千葉", "古家", "平井"):
        key, h, m3 = K[name][str(n)], TPL, MP3_ONLY.get((name, n), mp3)
        for k, val in {"{{QS}}": qh, "{{NAME}}": name, "{{MEET}}": esc(MEET), "{{NN}}": f"{n:02d}", "{{N}}": str(n), "{{CD}}": cd, "{{TITLE}}": esc(q["title"]),
                       "{{KEY}}": key, "{{MP3}}": m3, "{{V}}": str(V_N.get(n, V)), "{{PID}}": K[name]["pid"], "{{SUB}}": "毎朝", "{{SPAN}}": SPAN_ONLY.get((name, n), SPAN.get(n, "朝の5分")), "{{LOG_URL}}": LOG_URL}.items():
            h = h.replace(k, val)
        assert not re.search(r"\{\{[A-Z]", h) and "寺本" not in h and "毛利" not in h
        d = Path(__file__).parent / key; d.mkdir(exist_ok=True)
        (d / "index.html").write_text(h, encoding="utf-8")
        print(n, name, f"https://aimpoint.co.jp/kamei/m/{key}/")
