"""第2回（1/19）までの朝の5分（12/23〜1/18の27本＋1/19のおまけ28日目）のページを作る。python3 _make_pages_g2.py [作るところまでの本数]。1日分だけ作るなら --only 28
題とKEYは下の表。音声は mp3/<KEY>.mp3（波は <KEY>.json、python3 _make_levels.py）。ページは <KEY>/index.html（テンプレ _template_g2.html）。
視聴記録は研修・Kindleと同じ受け口（シート「毎朝音声_あなたのこと回答」の「聞いた記録」タブ、シリーズ「グルコン第2回までの朝の5分」）。
ニックネームは前の31日と同じもの（端末に保存）。選ぶときの重なり確認とお名前は前の受け口 LOG_URL。"""
import json, sys
from pathlib import Path
TITLES = ["自慢したいならおごれ", "磁石は努力で寄ってこない", "信頼は紙1枚で冷める", "実績を語るほど聞かれない", "早く着いたら黙っていろ", "アドバイスするほど黙られる", "自分の声を盗み聞きしろ", "我慢する人ほど人に求める", "自信はトイレで育つ", "いいことは黙ってしろ", "自分をほめるなら黙ってやれ", "三日で戻る人ほど正常", "意識しない所が一番働き者", "あなたの当たり前は借り物だ", "天才に見える人ほど泥だらけ", "出られない2年が日本一をつくる", "図鑑の馬は蹴ってこない", "LINE100回はごはん1回に負ける", "考えるな、ドキッとしろ", "信じきれない言葉を書け", "未来の自分は過去にいる", "お金で買えるのは5つに1つ", "頼られたいなら先に頼れ", "威張る人ほど腹ペコ", "手紙にお願いは書くな", "納豆は見えない財布", "明日は答えを持たずに来い", "復習は忘れてからしろ"]
KEYS = ["9a6jjrc45mkg", "3r773vwnzoy9", "4jd7ktonfb7x", "diacghndm12w", "vbt3k04cv1rm", "3f3qko4cuweg", "obfyt6tcs6u8", "01fjupsay9k0", "ktmg4shpmvkt", "inue0yhfcw6o", "00q04txt9w4o", "n4523293bo2o", "5cln2mcrzvex", "s2nfikjac2e4", "i47nfzcqk4iw", "oo11wdm4aekc", "6ppwcpy1ghw9", "joap1ccsyvpc", "4wjggrza9v4q", "lzw5u1dtym2r", "a86803odd02n", "2j1ulltyzesb", "hh2l8dr7wwko", "6naglo970the", "a3ohqtna3gzm", "mhau693v2moh", "vxwlzh4alfp7", "m8jzqanz3a4k"]
LOG_URL = "https://script.google.com/macros/s/AKfycbx-ZoNE6ouWsx_Rn4HSwRQD4N0lECpzGKOvAZaa1Q9z2XrGClpx945BkN47Rdb0P7GJ/exec"
REC_URL = "https://script.google.com/macros/s/AKfycbynBtX-TYDd1fjN02duC4REIolLYLul5zWF1WVB2gvu3EbNVSen6qQmT5k90yl8jKoN/exec"
ONLY = int(sys.argv[sys.argv.index("--only") + 1]) if "--only" in sys.argv else 0
UPTO = ONLY or (int(sys.argv[1]) if len(sys.argv) > 1 else len(TITLES))
# 日ごとに変える言葉（28日目は第2回の当日）。{n} は問題の数
WORDS = {"V": "", "QHEAD": "大和の{n}問", "QNOTE": "", "HELLO": "おはよう！今日の音声から'+Q.length+'問いくよ。タップで答えてね。", "THX": "ぜんぶ答えてくれて、", "BYE": "また明日の朝7時にね。"}
W28 = {"V": "?v=2", "QHEAD": "大和の3問＋予習の問い", "QNOTE": "書いてくれたひとことは、今夜の第2回の材料にします。", "HELLO": "おはよう！復習を3問と、予習の問いを1ついくよ。", "THX": "答えてくれて、", "BYE": "今夜8時、第2回で会おうね。"}
QZ = json.loads((Path(__file__).with_name("_quiz_g2.json")).read_text(encoding="utf-8")) if Path(__file__).with_name("_quiz_g2.json").exists() else {}
TPL = Path(__file__).with_name("_template_g2.html").read_text(encoding="utf-8")
for i, t in enumerate(TITLES, 1):
    if i > UPTO: break
    if ONLY and i != ONLY: continue
    last = len(TITLES) if i >= 28 else 27   # 28日目はおまけ：27日目までの一覧には出さない
    lst = json.dumps([{"n": j, "t": TITLES[j - 1], "k": KEYS[j - 1] if j <= i else ""} for j in range(1, last + 1)], ensure_ascii=False)
    html = (TPL.replace("{{LIST}}", lst).replace("{{SITE}}", "エイムポイント").replace("{{N}}", str(i)).replace("{{NN}}", f"{i:02d}")
            .replace("{{TITLE}}", t).replace("{{COURSE}}", "うぬぼれは密室で育てろ｜第2回までの朝の5分").replace("{{LOG_URL}}", LOG_URL)
            .replace("{{REC_URL}}", REC_URL).replace("{{QUIZ}}", json.dumps(QZ.get(str(i), []), ensure_ascii=False)).replace("{{QN}}", str(len(QZ.get(str(i), [])))).replace("{{KEY}}", KEYS[i - 1]))
    for k, v in {**WORDS, **(W28 if i == 28 else {})}.items(): html = html.replace("{{" + k + "}}", v.replace("{n}", str(len(QZ.get(str(i), [])))))
    assert "{{" not in html.replace("indexOf('{{')", ""), i
    d = Path(__file__).parent / KEYS[i - 1]
    d.mkdir(exist_ok=True)
    (d / "index.html").write_text(html, encoding="utf-8")
print(f"{ONLY}日目だけ" if ONLY else f"{min(UPTO, len(TITLES))} pages")
