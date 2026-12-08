"""面談前の専用音声（面談を予約した方へ、面談の日まで毎朝3分）のページを作る。2026-12-07 さとぴー「今後も面談が入ったらそうしてくれる？」
1人ずつ PEOPLE に足す。ページは <KEY>/index.html、音声は mp3/<KEY>.mp3（波は python3 ../_make_levels.py と同じ作り方で mp3/<KEY>.json）。
KEY は推測できない12文字。台本は /mnt/project-files/kamei-follow/mendan/<人>_audio/ と、さとぴーのGoogleドキュメント。
LOG_URL は _mendan_audio.gs をウェブアプリにしたURL（聞いた記録と「今日の質問」の返事を受け取り、質問が来たらさとぴーにメールで知らせる）。"""
from pathlib import Path
LOG_URL = "https://script.google.com/macros/s/AKfycbxReoXatqmQOrneqKgHcAos4yV2IPE8F-il1kbgsmfKBSDFtWyEzjb0l857Zf0l73c/exec"   # ウィルが _mendan_audio.gs をデプロイしたら、ここに入れて作り直す
PEOPLE = {
 "suzuki-1216": {"name": "鈴木", "sub": "毎朝3分", "span": "朝の3分", "meet": "12月16日（水）16:30〜17:30", "days": [
  ("w5ti1auq3gez", "面談まであと8日", "人は、頑張る社長より、渡す社長に集まる", "鈴木さんのお店の求人の文。いちばん上の一行に、何を書けば「この人の下で働きたい」と思ってもらえるのか。"),
  ("oaejtnn8mx0r", "面談まであと7日", "名前を呼ばれた人は、辞めない", "先輩のお店では、入った人がどれくらい続いているのか。続く人を作るために、オーナーが毎日やっていることは何か。"),
  ("fz8zlqbh8263", "面談まであと6日", "20人のお店は、1人目の先生から始まる", "1人目の先生役には、どんな人を選べばいいのか。何か月くらいで、教えられるようになるのか。"),
  ("kr87co1f2s5k", "面談まであと5日", "300万円という答えは、まちがいじゃない", "鈴木さんの地域と、今の単価で計算し直したら、スタッフ1人あたり、いくら残るのか。"),
  ("2f826zdu8yug", "面談まであと4日", "仕事が減る年ほど、人がいるお店が強い", "仕事が少ない月、先輩のお店では、スタッフさんに何をしてもらっているのか。そのあいだのお給料は、どうしているのか。"),
  ("ritr1odgn2w6", "面談まであと3日", "ひとりで決めない社長は、強い", "加盟したら、最初の1か月、だれに、何を、どんなふうに相談できるのか。"),
  ("rdqgukv3vw8s", "面談まであと2日", "お金の管理は、まかせたままでいい", "毎日の数字は、どこで、どんな画面で見られるのか。加盟金のお約束の条件は、くわしくはどうなっているのか。"),
  ("nipwf2bkx4pw", "面談は明日です", "1月に迎える人は、5月に笑っている", "1月に1人目を迎えるなら、いつまでに、何を始めればいいのか。"),
  ("rfo33ycqmq2x", "今日は面談の日です", "今日は、何も準備しなくていい", "この8日間の質問から、いちばん聞きたいものを1つだけ。ここに書いておいていただければ、今日はそこから始めます。"),
 ]},
 "eto-1221": {"name": "江藤", "sub": "毎日2分", "span": "今日の2分", "meet": "12月21日（月）10:30〜11:30", "days": [
  ("qed2rlsnt2jr", "面談まであと13日", "できないと思っていたことの多くは、まだやっていないだけ", "経験のないところから始めた先輩は、研修のどこで、いちばんつまずいたのか。そこを、どうやって越えたのか。"),
 ]},
}
TPL = Path(__file__).with_name("_template.html").read_text(encoding="utf-8")
def esc(s): return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
n = 0
for pid, p in PEOPLE.items():
    for i, (key, cd, title, q) in enumerate(p["days"], 1):
        d = Path(__file__).parent / key
        d.mkdir(exist_ok=True)
        h = TPL
        for k, v in {"{{NAME}}": esc(p["name"]), "{{MEET}}": esc(p["meet"]), "{{NN}}": f"{i:02d}", "{{N}}": str(i), "{{CD}}": esc(cd),
                     "{{TITLE}}": esc(title), "{{Q}}": esc(q), "{{KEY}}": key, "{{PID}}": pid, "{{SUB}}": p["sub"], "{{SPAN}}": p["span"]}.items():
            h = h.replace(k, v)
        if LOG_URL.startswith("https://"): h = h.replace("{{LOG_URL}}", LOG_URL)
        (d / "index.html").write_text(h, encoding="utf-8"); n += 1
print(n, "pages")
