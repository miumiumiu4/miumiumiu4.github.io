/* 面談前決着メソッド v3（2026-12-06）
   順番：①叶えたいこと（なぜ×2）→②同じ想いの先輩の声→③続けるための燃料→④燃料代→⑤あなたに似た先輩→⑥日にちを選ぶ
   台本：Claude Duet の kamei-follow/台本_3分ダッシュ_v3.md。切り抜きは加盟者さんの YouTube（限定公開）を始まりと終わりの秒で流す。
   入口の印：?w=money|hito|jibun|kazoku（資料ページで選んだ気になること）、?n=1|3|5|10|20（人数）、?k=（2回目の個別リンクの印。k.json）。
   記録と予約の送り先は資料ページ（w56ph2xcdrxe）と同じ。 */
(function(){
"use strict";
var QS=new URLSearchParams(location.search);
var BOOK=window.KAIWA_BOOK||"",LOG=BOOK,VQ=window.KAIWA_V?"?v="+window.KAIWA_V:"";
var ME="../w56ph2xcdrxe/chara/miura.jpg",GUTS="../w56ph2xcdrxe/chara/guts.svg";
var PAGE="面談前決着v3";

/* ---- 記録（資料ページと同じ端末の番号を使う＝同じ人の続きとして読める） ---- */
var SID=(function(){var k="kaiwa_sid",x="";try{x=localStorage.getItem(k)||""}catch(e){}
  if(!/^[a-z0-9]{16}$/.test(x)){var a=new Uint8Array(16),c="abcdefghijkmnpqrstuvwxyz23456789";try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<16;i++)a[i]=Math.random()*256}x="";for(var j=0;j<16;j++)x+=c.charAt(a[j]%c.length);try{localStorage.setItem(k,x)}catch(e){}}return x})();
var TEST=(function(){try{if(QS.get("test")==="1")localStorage.setItem("kaiwa_test","1");return localStorage.getItem("kaiwa_test")==="1"}catch(e){return QS.get("test")==="1"}})();
var KEYK=(QS.get("k")||"").replace(/[^a-z0-9]/g,"").slice(0,12);
var FROM=(QS.get("utm_source")||QS.get("from")||"")+(document.referrer?"｜"+document.referrer.slice(0,120):""),lastT=Date.now();
function track(type,key,val){if(!LOG)return;var now=Date.now(),b=JSON.stringify({test:TEST,sid:SID,page:PAGE,src:FROM,k:KEYK,ua:navigator.userAgent.slice(0,120),
  ev:{t:new Date(now).toISOString(),type:type,key:key,val:val==null?"":String(val),sec:Math.round((now-lastT)/1000)}});lastT=now;
  try{if(!(navigator.sendBeacon&&navigator.sendBeacon(LOG,new Blob([b],{type:"text/plain"}))))fetch(LOG,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:b})}catch(e){}}

/* ---- 中身 ---- */
var WORRY={money:"最初に払うお金",hito:"働いてくれるスタッフが見つかるか",jibun:"自分にできるか",kazoku:"家族との生活"};
var WISH={A:"家族との時間を取り戻したい",B:"収入の天井を超えたい",C:"体が動かなくなる前に、仕組みを作りたい",D:"迷いを終わらせて、自分の力を試したい"};
var WISHS={A:"家族との時間",B:"収入の天井を超えること",C:"体が動くうちに仕組みを作ること",D:"迷いを終わらせること"};
var WHY={A:["今、子どもと過ごす時間が少ない","休みの日も仕事のことを考えている","家族に我慢をさせている気がする"],
  B:["頑張っても売上が頭打ち","自分が動いた分しか増えない","先の見通しが立たない"],
  C:["ケガや病気をしたら収入が止まる","年齢とともに現場がきつい","もう体を壊したことがある"],
  D:["ずっと何かを探してきた","やり方が分からず止まっている","自分を変えたい"]};
var HAPPY=["家族","自分自身","お客様","一緒に働く仲間"];
var NIN=[["ひとりから","1"],["スタッフ1〜3人","3"],["スタッフ5人以上","5"],["まだ決めていない","0"]];
function ninKey(n){n=+n;return n>=5?"5":n>=2?"3":n===1?"1":"3"}
var NINL={"1":"ひとりから","3":"スタッフ1〜3人で","5":"スタッフ5人以上で"};
var FUEL={"1":"ひとりなら、年約560万円、月約47万円が残る例です。",
  "3":"スタッフ3人なら、年約896万円、月約75万円が残る例です。",
  "5":"スタッフ5人なら、年約1,120万円、月約93万円が残る例です。"};
/* 切り抜き：v＝YouTube、s／e＝秒 */
var M="TPEKBiRko_8",MK="qhJFpLX-nak",TA="7sL9Sz40pUo",SA="mkqBiCNi0JY";
var C2={A:{v:M,s:1217,e:1259,who:"松本さん",cap:"家族でシンガポールに1週間。現場はスタッフに任せていました"},
  B:{v:MK,s:372,e:396,who:"向井さん",cap:"前のフランチャイズで最大1,500万円だった売上が、2年1か月で1億2,000万円に"},
  C:{v:M,s:443,e:488,who:"松本さん",cap:"ひとり親方のころ、ケガをしたら収入が止まる怖さ"},
  D:{v:TA,s:933,e:966,who:"田岡さん",cap:"9年迷った僕でも、結果を出せた。やることが全部決まっている"}};
/* 気になること別の声（12/7 案）：資料ページの「気になること」に、その答えとして流す。同じ動画の同じ所を2回は流さない */
var CW={money:{v:TA,s:841,e:871,who:"田岡さん",cap:"未経験から始めて、去年の売上が6,500万円。毎年上がって、やることは減っている"},
  hito:{v:SA,s:621,e:656,who:"悟さん",cap:"神奈川だけでスタッフ25名、事務7名、研修中6名。これから関東に広げる"},
  jibun:{v:TA,s:935,e:967,who:"田岡さん",cap:"9年迷った僕でも、結果を出せた。やることが全部決まっている"},
  kazoku:{v:M,s:1132,e:1181,who:"松本さん",cap:"ひとりの頃は家族旅行なんて行けなかった。1年後、家族3人で沖縄へ"}};
/* 日にちの直前の声（12/7 案）：松本さんが三浦の実績を見て、締め切り1時間前に申し込んだ話 */
var C6={v:M,s:569,e:599,who:"松本さん",cap:"ゼロから3年で最高月商1,700万円の実績を見て「この人や」。締め切り1時間前に、すぐ申し込んだ"};
var PLAYED=[];function seen(c){return PLAYED.some(function(p){return p.v===c.v&&c.s<p.e&&p.s<c.e})}
function cw(at,L){var c=CW[S.w];if(!c||at!==({money:4,hito:3,jibun:2,kazoku:2})[S.w]||seen(c)||(S.w==="kazoku"&&S.a.wish==="A"))return say(L);
  L.push("気になっていた「"+WORRY[S.w]+"」の答えを、"+c.who+"の声で先にお聞きください。");
  return say(L).then(function(){return clip(c,c.cap)})}
var C5={
  A1:{v:M,s:1045,e:1088,who:"松本さん",res:"松本さんは、ひとり親方から始めて、任せる仕組みでスタッフが自分よりうまくなりました。今では家族で沖縄、シンガポール、マレーシアにも行っています。"},
  A3:{v:MK,s:466,e:492,who:"向井さん",res:"向井さんは、スタッフに任せて、自分が現場に出るより体も楽になりました。"},
  A5:{v:SA,s:365,e:395,who:"悟さん・風花さん",res:"悟さん・風花さんは、ご夫婦で一緒にお店を育てています。"},
  B1:{v:M,s:1094,e:1134,who:"松本さん",res:"松本さんは、年900万円の売上から、2,600万円、6,000万円へと伸ばしました。"},
  B3:{v:MK,s:324,e:352,who:"向井さん",res:"向井さんは、大阪にいながら各地でスタッフを雇い、その土地の指導者が育ててくれています。"},
  B5:{v:SA,s:693,e:724,who:"悟さん・風花さん",res:"悟さん・風花さんは、初月の売上800万円から、去年は1億6,000万円になりました。"},
  C1:{v:M,s:1045,e:1088,who:"松本さん",res:"松本さんは、ひとり親方から、任せる仕組みでスタッフが自分よりうまくなり、自分が現場を離れられるようになりました。"},
  C3:{v:MK,s:440,e:492,who:"向井さん",res:"向井さんのお店では、26歳のスタッフが手取り66万円。向井さんは、自分が出るより体が楽になりました。"},
  C5:{v:TA,s:792,e:840,who:"田岡さん",res:"田岡さんは、自分が教えなくても、遠くのスタッフを研修してもらえる仕組みで広げています。"},
  D1:{v:TA,s:841,e:879,who:"田岡さん",res:"田岡さんは、未経験から始めて、去年の売上が6,500万円。仕組みをなぞっただけ、と話しています。"},
  D3:{v:MK,s:765,e:802,who:"向井さん",res:"向井さんは、先に成果を出した人がいるから、不安がなかったと話しています。"},
  D5:{v:TA,s:792,e:840,who:"田岡さん",res:"田岡さんは、地方でも不利はなく、組織ができあがる仕組みで広げています。"}};

var DASH=QS.get("from")==="dash";
/* タイプの答え（12/16）：資料ページの「あなたならどうする？」の印。?ty=1A3C5B の形。予約メモに「タイプ：Aが2、Cが1」で入れる */
var TY=/^([1-5][ABCD]){1,5}$/.test(QS.get("ty")||"")?QS.get("ty"):"";
function typeNote(){if(!TY)return"";var k={};TY.replace(/[1-5]([ABCD])/g,function(_,c){k[c]=(k[c]||0)+1});
  return"タイプ："+Object.keys(k).sort().map(function(c){return c+"が"+k[c]}).join("、")+"（"+TY.replace(/([1-5])/g," 質問$1").trim()+"）"}
var S={w:WORRY[QS.get("w")]?QS.get("w"):"",n:/^\d+$/.test(QS.get("n")||"")?QS.get("n"):"",a:{}};

/* ---- 画面の部品 ---- */
var feed=document.getElementById("feed"),stepEl=document.getElementById("step");
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function down(el){setTimeout(function(){(el||feed.lastChild).scrollIntoView({behavior:"smooth",block:"start"})},60)}
var FAST=+QS.get("fast")||1;
function wait(ms){return new Promise(function(r){setTimeout(r,ms/FAST)})}
function step(n,t){stepEl.textContent=n+"/6 "+t}
var first=true;
function say(lines){return lines.reduce(function(p,tx){return p.then(function(){
  var m=E("div","msg"),i=E("img");i.src=ME;i.alt="三浦";var b=E("div","b");b.appendChild(E("span","n",first?"三浦（代表）":"三浦"));first=false;
  b.appendChild(document.createTextNode(tx));m.appendChild(i);m.appendChild(b);feed.appendChild(m);down(m);
  return wait(Math.min(2600,Math.max(900,tx.length*55)))})},Promise.resolve())}
function me(tx){var d=E("div","me");d.appendChild(E("span","",tx));feed.appendChild(d)}
function choose(q,opts,key){return new Promise(function(res){var w=E("div","opts");if(q)w.appendChild(E("p","q",q));
  opts.forEach(function(o,i){var b=E("button",o[2]||"",o[0]);b.type="button";b.onclick=function(){w.remove();if(!o[3])me(o[0]);track("押した",key,o[0]);res(o[1]==null?i:o[1])};w.appendChild(b)});
  feed.appendChild(w);down(w)})}

/* ---- 切り抜き（YouTube をページの中で。題とロゴは押せない覆い。終わる直前に止めて、関連動画を出さない） ---- */
var ytReady=null;
function ytApi(){if(!ytReady)ytReady=new Promise(function(r){if(window.YT&&YT.Player)return r();window.onYouTubeIframeAPIReady=r;var s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";document.head.appendChild(s)});return ytReady}
var nClip=0;
function clip(c,label,go){PLAYED.push(c);return new Promise(function(res){var id="ytc"+(++nClip),box=E("div","clip");
  box.appendChild(E("div","who",c.who+"｜"+label));var fr=E("div","fr"),ph=E("div");ph.id=id;fr.appendChild(ph);fr.appendChild(E("div","cover"));
  var pl=E("button","pl");pl.type="button";pl.appendChild(E("span","","▶ "+c.who+"の声を聞く"));fr.appendChild(pl);box.appendChild(fr);feed.appendChild(box);down(box);
  var P=null,T=0,seen={};
  ytApi().then(function(){P=new YT.Player(id,{host:"https://www.youtube-nocookie.com",videoId:c.v,width:"100%",height:"100%",
    playerVars:{start:c.s,end:c.e,rel:0,playsinline:1,modestbranding:1,iv_load_policy:3,fs:0,controls:1,disablekb:1},
    events:{onStateChange:function(e){if(e.data===1){pl.hidden=true;if(!seen.s){seen.s=1;track("見た","先輩の声",c.who+" "+c.s+"秒〜")}}}}});
    clearInterval(T);T=setInterval(function(){if(!P||!P.getCurrentTime)return;var t=P.getCurrentTime();
      if(P.getPlayerState&&P.getPlayerState()===1&&t>=c.e-.6){P.pauseVideo();P.seekTo(c.s,true);if(!seen.e){seen.e=1;track("見た","先輩の声",c.who+" 最後まで")}
        pl.hidden=false;pl.firstChild.textContent="↺ もう一度聞く"}},250)});
  pl.onclick=function(){if(P&&P.playVideo){P.playVideo();setTimeout(function(){if(P.getPlayerState&&P.getPlayerState()!==1)pl.hidden=true},1500)}};
  if(go)return res();/* 日にちの直前：「続きへ」を挟まず、すぐ日にちのボタンを出す */
  choose(null,[["聞き終わったら、続きへ",null,"",1]],"先輩の声のあと").then(function(){try{P&&P.pauseVideo&&P.pauseVideo()}catch(e){}res()})})}

/* ---- 流れ ---- */
var K={};
function getK(){if(!KEYK)return Promise.resolve();return fetch("k.json"+VQ,{cache:"no-cache"}).then(function(r){return r.json()}).then(function(j){K=j[KEYK]||{};
  if(K.w&&!S.w)S.w=K.w;if(K.n&&!S.n)S.n=String(K.n)}).catch(function(){})}

function run(){
  track("開いた","面談前決着v3",[S.w,S.n].join("/"));
  var open=["お楽しみ様です。三浦です。"];
  if(S.w&&DASH)open.push("「"+WORRY[S.w]+"」が気になる、と選んでくださいましたね。ここからは、もう一歩、あなたのことを聞かせてください。");
  else if(S.w)open.push("前回、「"+WORRY[S.w]+"」が気になる、と選んでくださいましたね。その答えは、このあと必ずお出しします。");
  else if(KEYK)open.push("前回、資料を開いてくださって、ありがとうございます。今回は、あなたの答えに合わせて進む形にしました。");
  if(DASH)open.shift();
  open.push("独立って、お金のためにするものじゃないと僕は思っています。","お金は燃料。走らせるのは、あなたの中の「叶えたいこと」です。","だから最初に、それを聞かせてください。");
  step(1,"叶えたいこと");
  say(open).then(function(){
    return choose("独立して、いちばん叶えたいことは？",[["家族との時間を取り戻したい","A"],["収入の天井を超えたい","B"],["体が動かなくなる前に、仕組みを作りたい","C"],["迷いを終わらせて、自分の力を試したい","D"]],"叶えたいこと")})
  .then(function(a){S.a.wish=a;return say(["「"+WISH[a]+"」。それは、なぜですか？"])})
  .then(function(){return choose(null,WHY[S.a.wish].map(function(x){return[x,x]}),"なぜ")})
  .then(function(b){S.a.why=b;return say(["それが叶ったら、誰がいちばん喜びますか？"])})
  .then(function(){return choose(null,HAPPY.map(function(x){return[x,x]}),"喜ぶ人")})
  .then(function(h){S.a.happy=h;var s=E("div","sum");
    s.textContent="「"+WISH[S.a.wish]+"。なぜなら、"+S.a.why+"から。叶ったら、"+(h==="自分自身"?"自分自身":h)+"がいちばん喜ぶ。」";feed.appendChild(s);down(s);
    return say(["それが、あなたが走る理由ですね。ここから先は、その理由のために話します。"])})
  /* ② 信頼獲得 */
  .then(function(){step(2,"同じ想いの先輩");var c=C2[S.a.wish],L=[c.who+"も、あなたと同じところから始めました。"];
    if(S.a.wish==="A")L.push("松本さんは目の前の生活で必死だったところから、家族で沖縄、シンガポール、マレーシアにも行けるようになりました。");
    return say(L).then(function(){return clip(c,c.cap)}).then(function(){return cw(2,[])})})
  /* ③ 続けるための燃料 */
  .then(function(){step(3,"続けるための燃料");
    var L=["想いは、続けないと叶いません。続けるには燃料が要ります。","毎月、手元にどれだけ残れば、その想いを走らせ続けられるか。"];
    if(S.n){var k=ninKey(S.n);S.a.nin=k;L.push("前回「"+(S.n==="1"?"ひとり":"スタッフ"+S.n+"人")+"」と答えてくださったので、その例でお見せします。");return say(L).then(function(){return k})}
    return say(L).then(function(){return choose("最初は何人で始めたいですか？",NIN,"人数")}).then(function(v){S.a.ninRaw=v;S.a.nin=v==="0"?"3":v;return S.a.nin})})
  .then(function(k){var L=[];if(S.a.ninRaw==="0")L.push("まだ決めていなければ、スタッフ3人の例でお見せします。");
    L.push(FUEL[k],"スタッフ1人が1年で残す利益は、約112万円。人が増えるほど、あなたが現場を離れても燃料が残ります。");
    if(S.w==="hito"&&!CW.hito)L.push("気になっていた「スタッフが見つかるか」は、面談であなたの地域の数字を出してお答えします。");
    return cw(3,L)})
  /* ④ 燃料代 */
  .then(function(){step(4,"燃料代");var L=[];
    if(S.w==="money"&&!DASH)L.push("お待たせしました。気になっていた、最初に払うお金の話です。");else L.push("最後に、燃料代の話です。");
    L.push("加盟金は、最初に30万円、あとは月10万円の分割にできます。銀行や公庫の審査はありません。",
      "月10万円は、スタッフ1人が生む利益（月約9万円）で、ほぼまかなえます。",
      "最初の2か月はロイヤリティがかかりません。この間に1人目を迎える方が多いです。",
      "それでも、一緒に決めた行動をすべて行い記録を出して、2年間の粗利が加盟金に届かなければ、加盟金は全額お返しします。",
      "燃料が切れて、想いが止まることがないようにしています。");
    return cw(4,L)})
  /* ⑤ 定義付け */
  .then(function(){step(5,"あなたに似た先輩");var key=S.a.wish+S.a.nin,c=C5[key],
      who=S.a.ninRaw==="0"?"まだ人数を決めていないあなたは":NINL[S.a.nin]+"始めたいあなたは";
    var L=["「"+WISHS[S.a.wish]+"」を選んで、"+who+"、同じ道を選んで結果を出している"+c.who+"と似ています。","だから、このやり方がぴったりです。",c.res];
    if(S.w==="jibun")L.push("「自分にできるか」の答えは、"+c.who+"の声にあります。");
    if(S.w==="kazoku")L.push("「家族との生活」がどう変わるかも、"+c.who+"の声で聞いてください。");
    if(seen(c)){L.push("先ほどお聞きいただいた"+c.who+"の声のとおりです。");return say(L)}
    return say(L).then(function(){return clip(c,"あなたに似た先輩")})})
  /* ⑥ 日にち */
  .then(function(){step(6,"日にちを選ぶ");var c=C5[S.a.wish+S.a.nin];
    return say([c.who+"が歩いた道を、あなたの地域と人数で、60分で一緒に地図にします。","いつ1人目を迎えて、何月に燃料代を払い終わり、月いくら残るか。その場で出します。"])
      .then(function(){if(seen(C6))return;return say(["松本さんも、最初はメール1通を見ただけでした。そこから一歩を踏み出したときの30秒です。"]).then(function(){return clip(C6,C6.cap,1)})})})
  .then(function(){var w=E("div","opts"),b=E("button","main","自分の地図を作る日を選ぶ");b.type="button";
    b.onclick=function(){track("押した","日にち","自分の地図を作る日を選ぶ");w.remove();me("自分の地図を作る日を選ぶ");booking()};
    w.appendChild(b);w.appendChild(E("p","note","ご都合が合わない場合は、ご希望日時を12月16日以降でいただけますと幸いです。"));feed.appendChild(w);down(w)});
}

/* ---- 日にち選び（資料ページと同じ仕組み：三浦のGoogleカレンダーの空き） ---- */
var WD="日月火水木金土";
function jst(iso){var d=new Date(new Date(iso).getTime()+9*3600000);return{m:d.getUTCMonth()+1,d:d.getUTCDate(),w:WD.charAt(d.getUTCDay()),h:d.getUTCHours(),mi:d.getUTCMinutes()}}
function hm(t){return t.h+":"+(t.mi<10?"0":"")+t.mi}
var TACHIBA=["すでに職人として働いている","すでに自分のお店をやっている","エアコンクリーニングは、これから（未経験）"];
function chips(box,list,fn){var w=E("div","chips");list.forEach(function(x){var b=E("button","",x[0]);b.type="button";b.onclick=function(){[].forEach.call(w.children,function(y){y.setAttribute("aria-pressed",String(y===b))});fn(x[1])};w.appendChild(b)});box.appendChild(w);return w}
function booking(){var c=E("div","bkc");feed.appendChild(c);down(c);
  c.appendChild(E("p","bh","自分の地図を作る日を選ぶ"));c.appendChild(E("p","bs","加盟の個別面談（オンライン・約60分）の、空いている日にちです"));
  var body=E("div");c.appendChild(body);body.appendChild(E("p","m","空いている日にちを、調べています…"));
  fetch(BOOK+"?slots=1&type=mendan").then(function(r){return r.json()}).then(function(j){var slots=j&&j.slots||[];body.textContent="";
    if(!slots.length){body.appendChild(E("p","m","ただいま、選べる日にちがありません。ご希望日時を12月16日以降で、このご案内へのご返信でお知らせいただけますと幸いです。"));return}
    var by={},order=[];slots.forEach(function(iso){var t=jst(iso),k=t.m+"/"+t.d+"（"+t.w+"）";if(!by[k]){by[k]=[];order.push(k)}by[k].push(iso)});
    body.appendChild(E("h4","","① お話しする日を選ぶ"));var tw=E("div"),aw=E("div"),fw=E("div"),iso=null,time="",day="",tb=null;
    chips(body,order.map(function(k){return[k,k]}),function(k){day=k;iso=null;tw.textContent="";aw.textContent="";fw.textContent="";
      tw.appendChild(E("h4","","② 始まる時間を選ぶ（約60分・オンライン）"));
      chips(tw,by[k].map(function(x){return[hm(jst(x)),x]}),function(x){iso=x;time=hm(jst(x));aw.textContent="";fw.textContent="";
        aw.appendChild(E("h4","","③ 今のお立場に、いちばん近いものはどれですか？"));
        chips(aw,TACHIBA.map(function(x){return[x,x]}),function(x){tb=x;form()})})});
    body.appendChild(tw);body.appendChild(aw);body.appendChild(fw);
    function fld(l,t,ac){var d=E("label","fld",l),i=E("input");i.type=t;if(ac)i.autocomplete=ac;d.appendChild(i);return[d,i]}
    function form(){if(fw.firstChild)return;
      fw.appendChild(E("h4","","④ 最後に、連絡先だけ教えてください"));var s=fld("姓","text","family-name"),g=fld("名","text","given-name"),e=fld("メールアドレス","email","email"),p=fld("携帯番号","tel","tel");
      [s,g,e,p].forEach(function(x){fw.appendChild(x[0])});down(fw);
      var ok=E("button","go","この日にちで地図を作る"),m=E("p","m");ok.type="button";fw.appendChild(ok);fw.appendChild(m);fw.appendChild(E("p","pt","ご入力いただいた情報は、面談のご連絡のためだけに使います。"));
      ok.onclick=function(){if(!iso||!tb){m.textContent="日にち・時間・お立場を選んでください。";return}
        if(!s[1].value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e[1].value.trim())||p[1].value.replace(/\D/g,"").length<10){m.textContent="お名前・メールアドレス・携帯番号をご確認ください。";return}
        ok.disabled=true;m.textContent="日にちを、お取りしています…";
        var note=["面談前決着v3から","立場："+tb,typeNote(),"叶えたいこと："+WISH[S.a.wish],"なぜ："+S.a.why,"喜ぶ人："+S.a.happy,"人数："+(S.a.ninRaw==="0"?"まだ決めていない":S.n?S.n+"人（前回の答え）":NINL[S.a.nin]),"気になること："+(WORRY[S.w]||"")].filter(Boolean).join("／").slice(0,480);
        fetch(BOOK,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({type:"mendan",start:iso,name:(s[1].value.trim()+" "+g[1].value.trim()).trim(),email:e[1].value.trim(),phone:p[1].value.trim(),note:note+"／端末の番号："+SID+(KEYK?"／印："+KEYK:""),nick:"",src:(location.pathname+(FROM?"／"+FROM:"")).slice(0,200),test:TEST})})
          .then(function(r){return r.json()}).then(function(x){
            if(x&&x.ok){var when=x.when||(day+" "+time);track("予約した","面談",when);body.textContent="";var d=E("div","done"),gi=E("img");gi.src=GUTS;gi.alt="";d.appendChild(gi);body.appendChild(d);
              body.appendChild(E("h4","","お話しする日が決まりました"));body.appendChild(E("p","m",when+"（オンライン・約60分）"));body.appendChild(E("p","","確認のメールと、Zoomの入り方をお送りしました。当日、あなたの地図を一緒に作れるのを楽しみにしています。"));down(body);return}
            ok.disabled=false;m.textContent=x&&x.error==="taken"?"選ばれた時間は、たった今うまりました。おそれいりますが、別の時間をお選びください。":"うまく送れませんでした。入力をご確認のうえ、もう一度お試しください。"})
          .catch(function(){ok.disabled=false;m.textContent="通信がうまくいきませんでした。もう一度お試しください。"})}}
  }).catch(function(){body.textContent="";body.appendChild(E("p","m","空いている日にちを読み込めませんでした。少し時間をおいて、もう一度開いてください。"))})}

getK().then(run);
})();
