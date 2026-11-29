/* 会話型の加盟資料 v3「3分ダッシュ」：動画で進む骨組み（2026-11-30）
   動画は画面の中に1本（同じ <video> を入れ替える）。字幕は media/◯◯.json（動画担当の time_detail.json と同じ形）。
   本物の動画が来たら media/ のファイルを置き換えて tools/prep_media.py を1回動かすだけ。 */
(function(){
"use strict";
var QS=new URLSearchParams(location.search);
var KEY="kaiwa_v3_dash";
var ICON={"三浦":"chara/miura.jpg","大和":"chara/yamato.svg"};          /* 話し手の丸アイコン（差し替えやすく） */
var FULL={"三浦":"三浦（代表）","大和":"大和（三浦の息子）"};           /* 最初の1回だけの呼び名 */

/* ---- 質問（設計役の決定の文。変えない） ---- */
var Q={
 q0:{t:"エアコンクリーニングのお店を開いたら、お金はいくら残るのか。1分の動画で見てみますか？",
     line:"ありがとうエアコンお掃除専門店の三浦と、息子の大和がご案内します",
     o:[["はい、見る","d1"],["今はやめておく","stop",1]]},
 q1:{t:"あなたも現場に出て、スタッフを3人雇い、4人で1年間続けたら、利益（税金を払う前）は、いくら手元に残ると思いますか？",
     o:[["300万円くらい","d2a300"],["600万円くらい","d2a600"],["900万円くらい","d2a900"]]},
 q2:{t:"もしオーナーになるとしたら、いちばん気になることは、どれですか？",
     o:[["お店を始める時に、最初に払うお金","d3amoney"],["働いてくれるスタッフが見つかるか","d3ahito"],["自分にできるか","d3ajibun"],["家族との生活","d3akazoku"]]},
 q3:{t:"60分のオンライン面談で、三浦と話してみますか？",
     o:[["日にちを選ぶ","book"],["もう少しくわしく見る","more"],["メールで相談する","mail"]]}
};
/* ---- 動画のあと：次の動画（質問を挟まず続けて流す）か、質問か ---- */
var NEXT={d1:"q1",d2a300:"d2b",d2a600:"d2b",d2a900:"d2b",d2b:"q2",d3amoney:"d3b",d3ahito:"d3b",d3ajibun:"d3b",d3akazoku:"d3b",d3b:"q3"};
var ASK_BEFORE=2;
/* 動画の下の数字の札（設計役の指示 11/30）：声に from の言葉が出た時から、その動画と次の質問のあいだ出す */
var TAG={d1:{from:"6,842円",after:"q1",text:"スタッフが行った日：お店に6,842円（あなたは現場に行っていません）／\nあなたが自分で行った日：同じ1件で16,660円"}};
function tagAt(id,t){var g=TAG[id],el=document.getElementById("tag");if(!g){if(!(S.last&&TAG[S.last]&&TAG[S.last].after===S.at))el.hidden=true;return}
  var L=(CAP[id]||{}).lines||[],s=Infinity;for(var i=0;i<L.length;i++)if(L[i].caption.indexOf(g.from)>=0){s=L[i].start;break}
  el.textContent=g.text;el.hidden=t<s-.05}   /* 質問のテロップは、動画が終わる2秒前から */

/* ---- 音量：10のうち3。ページから音量を変えられない端末（iPhoneなど）は、音を0.3倍にした写し（media/q/） ---- */
var VOL=.3,NEEDG=(function(){if(QS.get("gain")==="0")return false;if(QS.get("gain")==="1")return true;try{var t=document.createElement("video");t.volume=.3;return Math.abs(t.volume-.3)>.05}catch(e){return true}})();
var VQ=window.KAIWA_V?"?v="+window.KAIWA_V:"";   /* 公開の時だけ、住所の印（古い動画が覚えられているのを避ける） */
function src(id){return "media/"+(NEEDG?"q/":"")+id+".mp4"+VQ}
function quiet(){if(!NEEDG){try{v.volume=VOL}catch(e){}}}
var RATE=+QS.get("fast")||1;
/* 出し分け（build_variants.py が入れる）：BOOK＝予約の仕組みの住所／"sample"＝例の日にち（送らない）／空＝準備中。MORE＝「もう少しくわしく見る」の行き先／空＝準備中 */
var BOOK=window.KAIWA_BOOK||"",MORE=window.KAIWA_MORE||"";   /* 確かめる時だけ ?fast=16 */
/* 見本表示：?preview=1 の時は、予約・メール相談・記録をどこにも送らない（画面は最後まで流れる） */
var PREVIEW=QS.get("preview")==="1";
/* ---- 押されたボタンの記録（2026-11-30）：予約と同じ Apps Script の「ボタンの記録」タブへ。名前やメールは送らない ---- */
var LOG=PREVIEW?"":(window.KAIWA_LOG||"");
var TOKEN=(QS.get("k")||"").replace(/[^A-Za-z0-9_-]/g,"").slice(0,40);
var SID=(function(){var k="kaiwa_v3_sid",s="";try{s=localStorage.getItem(k)||""}catch(e){}if(!/^[a-z0-9]{8,12}$/.test(s)){s=Math.random().toString(36).slice(2,12);try{localStorage.setItem(k,s)}catch(e){}}return s})();
var FROM=(function(){var q=[];QS.forEach(function(v,k){if(/^(utm_|from$|src$|ref$|ad$|gclid$|fbclid$)/.test(k))q.push(k+"="+v)});var r="";try{if(document.referrer){var u=new URL(document.referrer);if(u.host!==location.host)r="ref:"+u.host}}catch(e){}return(q.concat(r?[r]:[])).join(" ").slice(0,200)})();
var lastT=Date.now();
function track(type,key,val){var now=Date.now(),e={t:new Date(now).toISOString(),type:type,key:key||"",val:val==null?"":String(val),sec:Math.round((now-lastT)/1000),at:(S&&S.at)||""};lastT=now;
  if(!LOG)return;try{var body=JSON.stringify({k:TOKEN,sid:SID,ev:e,ua:navigator.userAgent.slice(0,120),page:location.pathname.slice(0,120),from:FROM});
    if(!(navigator.sendBeacon&&navigator.sendBeacon(LOG,new Blob([body],{type:"text/plain"}))))fetch(LOG,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:body})}catch(x){}}

var $=function(i){return document.getElementById(i)};
var v=$("v"),ov=$("ov"),play=$("play"),stage=$("stage");
var LEN={},CAP={},S=load();

function load(){try{var s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&s.at)return s}catch(e){}return{at:"q0",t:0,ans:{},seen:[],named:{},pct:0}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function getJSON(u){return fetch(u+(window.KAIWA_V?"?v="+window.KAIWA_V:""),{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json()})}

/* ---- 字幕：1回の読み上げを、2行に収まるかたまりに分ける ---- */
var MAXC=32;function setMax(){var c=document.getElementById("cap");var w=(c.clientWidth||300)-50-28;MAXC=Math.max(20,Math.floor(w/18.2)*2)}
function chunks(L){var out=[];L.forEach(function(l,li){
  var parts=l.caption.match(/[^。？！]+[。？！]*/g)||[],bits=[];
  parts.forEach(function(p){if(p.length<=MAXC){bits.push(p);return}
    var cur="";(p.match(/[^、]+、?/g)||[]).forEach(function(s){if(cur&&(cur+s).length>MAXC){bits.push(cur);cur=s}else cur+=s;while(cur.length>MAXC){bits.push(cur.slice(0,MAXC));cur=cur.slice(MAXC)}});if(cur)bits.push(cur)});
  var merged=[];bits.forEach(function(b){var k=merged.length-1;if(k>=0&&(merged[k]+b).length<=MAXC)merged[k]+=b;else merged.push(b)});
  var tot=merged.reduce(function(a,b){return a+b.length},0),t=l.start,d=l.end-l.start;
  merged.forEach(function(b){var e=t+d*b.length/tot;out.push({s:t,e:e,sp:l.speaker,tx:b,li:li});t=e})});return out}
var cur=null,curC=[],shown=-2,fullLine={};
function capShow(i){if(i===shown)return;shown=i;var c=$("cap");
  if(i<0){c.className="cap none";$("capt").textContent="";$("capn").textContent="";$("capi").removeAttribute("src");return}
  var k=curC[i],key=cur+":"+k.li;
  if(!(key in fullLine)){fullLine[key]=!S.named[k.sp];S.named[k.sp]=1;save()}
  c.className="cap"+(k.sp==="大和"?" y":"");$("capi").src=ICON[k.sp]||"";$("capi").alt=k.sp;
  $("capn").textContent=fullLine[key]?FULL[k.sp]:k.sp;$("capt").textContent=k.tx}
function capAt(t){var i=-1;for(var n=0;n<curC.length;n++){if(curC[n].s<=t+.05)i=n;else break}capShow(i)}
function yomu(id){var y=$("yomu"),b=$("yomut");b.textContent="";var L=(CAP[id]||{}).lines||[];
  L.forEach(function(l){var p=document.createElement("p"),n=document.createElement("b");n.textContent=l.speaker;p.appendChild(n);p.appendChild(document.createTextNode(l.caption));b.appendChild(p)});
  y.open=false;y.hidden=!L.length||S.at==="q0"}

/* ---- 進み具合の棒と「あと約◯分」 ---- */
function avg(a){return a.reduce(function(x,y){return x+(LEN[y]||0)},0)/a.length}
function restFrom(node){ /* node から最後までの、動画の残りの長さ（まだ選んでいない所は平均） */
  if(!node||node==="soon"||node==="stop")return 0;
  if(Q[node]){if(node==="q0")return restFrom("d1");if(node==="q3")return 0;
    var a=S.ans[node];if(a)return restFrom(a);
    return Q[node].o.reduce(function(x,o){return x+restFrom(o[1])},0)/Q[node].o.length}
  return (LEN[node]||0)+restFrom(NEXT[node])}
function watched(){return S.seen.reduce(function(x,id){return x+(id===S.at?0:(LEN[id]||0))},0)}
function bar(){var rem,el;
  if(LEN[S.at]){var t=v.duration&&!isNaN(v.duration)?v.currentTime:S.t||0;rem=Math.max(0,LEN[S.at]-t)+restFrom(NEXT[S.at]);el=watched()+t}
  else{rem=restFrom(S.at==="stop"?"q0":S.at);el=watched()}
  var p=el+rem>0?el/(el+rem):0;if(S.at==="q3"||S.at==="end")p=1;
  p=Math.max(p,S.pct||0);S.pct=p;
  $("bar").style.width=(p*100)+"%";var w=$("walker");w.style.left="calc("+p+" * (100% - "+(w.offsetWidth||60)+"px))";
  $("left").textContent=rem>=15?"あと約"+Math.max(1,Math.round(rem/60))+"分":""}

/* ---- 質問のテロップ（画面の動画の上。画面は動かない） ---- */
function ask(qid,opt){var q=Q[qid];ov.textContent="";ov.className="ov"+(qid==="q0"?" full":"");ov.dataset.q=qid;
  var h=document.createElement("p");h.className="qt";h.textContent=q.t;ov.appendChild(h);
  if(q.line){var l=document.createElement("p");l.className="line";l.textContent=q.line;ov.appendChild(l)}
  q.o.forEach(function(o){var b=document.createElement("button");b.type="button";b.textContent=o[0];if(o[2])b.className="sub";
    b.onclick=function(){choose(qid,o,b)};ov.appendChild(b)});
  ov.hidden=false}
function choose(qid,o,b){var go=o[1];track("押した",qid,o[0]);
  if(go==="mail"){S.ans[qid]=o[0];save();mailForm();return}
  if(go==="book"&&BOOK){S.ans[qid]=o[0];save();booking();return}
  if(go==="more"&&MORE){S.ans[qid]=o[0];save();location.href=MORE;return}
  if(go==="book"||go==="more")go="soon";
  if(go==="soon"){var s=ov.querySelector(".soon");if(!s){s=document.createElement("p");s.className="soon";ov.appendChild(s)}s.textContent="「"+o[0]+"」は準備中です";S.ans[qid]=o[0];save();return}
  if(go==="stop"){ov.textContent="";var p=document.createElement("p");p.className="qt";p.textContent="いつでもこのページから見られます";ov.appendChild(p);S.at="stop";save();bar();return}
  S.ans[qid]=go;start(go,true)}

/* ---- 動画を始める（押した指の動きの中で play を呼ぶ＝iPhoneでも音が出る） ---- */
var sb=null;
function soundBtn(){if(sb)return;sb=document.createElement("button");sb.type="button";sb.className="sound";sb.textContent="音を出して見る";
  sb.onclick=function(){track("押した","音を出す",S.at);v.muted=false;quiet();v.currentTime=0;v.play();sb.remove();sb=null};stage.appendChild(sb)}
function tryPlay(){quiet();v.muted=false;v.playbackRate=RATE;var p=v.play();
  if(p&&p.catch)p.catch(function(er){if(er&&er.name==="AbortError")return;v.muted=true;var q=v.play();
    var chk=function(){setTimeout(function(){if(v.paused){play.hidden=false}else if(v.muted)soundBtn()},300)};if(q&&q.then)q.then(chk,chk);else chk()})}
function load_(id){if(cur===id)return;cur=id;setMax();shown=-2;curC=CAP[id]?chunks(CAP[id].lines):[];capShow(-1);yomu(id);
  var u=src(id);if(v.getAttribute("src")!==u){v.src=u;v.load()}}
function start(id,doPlay){ov.hidden=true;document.getElementById("tag").hidden=true;$("yomu").hidden=!(CAP[id]||{}).lines;play.hidden=true;if(sb){sb.remove();sb=null}
  var prev=S.at;S.at=id;S.t=0;if(S.seen.indexOf(id)<0)S.seen.push(id);save();
  if(prev&&LEN[prev]&&prev!==id)addPast(prev);
  load_(id);if(doPlay)tryPlay();bar()}

v.addEventListener("timeupdate",function(){if(!LEN[S.at])return;var t=v.currentTime;capAt(t);tagAt(S.at,t);
  if(Math.floor(t)!==Math.floor(S.t||0)){S.t=t;save();bar()}S.t=t;
  var nx=NEXT[S.at],d=v.duration||LEN[S.at];if(Q[nx]&&d-t<=ASK_BEFORE&&ov.hidden)ask(nx);else if(!ov.hidden&&ov.dataset.q===nx&&d-t>ASK_BEFORE+.5)ov.hidden=true});
v.addEventListener("ended",function(){track("見終えた",S.at,Math.round(v.duration||LEN[S.at]||0)+"秒");var nx=NEXT[S.at];if(!nx)return;
  if(Q[nx]){if(ov.hidden||ov.dataset.q!==nx)ask(nx);var done=S.at;S.at=nx;S.last=done;save();addPast(done);bar()}
  else start(nx,true)});   /* ②A→②B、③A→③B は質問なしで続けて */
v.addEventListener("loadedmetadata",function(){v.playbackRate=RATE;if(LEN[S.at]&&S.t&&Math.abs(v.currentTime-S.t)>.5&&S.t<v.duration-.3)v.currentTime=S.t;bar()});
play.onclick=function(){play.hidden=true;track("押した","再生",S.at);tryPlay()};

/* ---- 面談の日にち選び（v2 の「予約つき」と同じ仕組み：三浦のGoogleカレンダーの空き ?slots=1&type=mendan）。
   質問のテロップと同じ場所（動画の上）に出す。申し込みの時に、立場を1問だけ聞く ---- */
var WD="日月火水木金土";
function jst(iso){var d=new Date(new Date(iso).getTime()+9*3600000);return{m:d.getUTCMonth()+1,d:d.getUTCDate(),w:WD.charAt(d.getUTCDay()),h:d.getUTCHours(),mi:d.getUTCMinutes()}}
function hm(t){return t.h+":"+(t.mi<10?"0":"")+t.mi}
function sampleSlots(){var out=[],now=new Date();for(var k=1;k<=14;k++){var d=new Date(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()+k)),wd=d.getUTCDay(),ts=wd===0||wd===6?[[21,0],[21,30],[22,0]]:[[[10,0],[13,30],[19,0],[21,0]],[[9,30],[15,0],[20,30]],[[11,0],[16,30],[19,30],[22,0]]][k%3];ts.forEach(function(t){out.push(new Date(d.getTime()+(t[0]-9)*3600000+t[1]*60000).toISOString())})}return out}
var REAL=BOOK&&BOOK!=="sample",slotsP=null;
function loadSlots(){if(!slotsP)slotsP=REAL?fetch(BOOK+"?slots=1&type=mendan").then(function(r){return r.json()}).then(function(j){return j&&j.slots||[]}):Promise.resolve(sampleSlots());return slotsP}
var TACHIBA=["すでに職人として働いている","すでに自分のお店をやっている","エアコンクリーニングは、これから（未経験）"];
function E(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function chips(box,list,fn){var w=E("div","chips");list.forEach(function(x){var b=E("button","",x[0]);b.type="button";b.onclick=function(){[].forEach.call(w.children,function(y){y.setAttribute("aria-pressed",String(y===b))});fn(x[1],b)};w.appendChild(b)});box.appendChild(w);return w}
function booking(){ov.textContent="";ov.className="ov bk";var c=E("div","bkc");ov.appendChild(c);
  c.appendChild(E("p","bh","お話しする日を選ぶ"));c.appendChild(E("p","bs","加盟の個別面談（オンライン・約60分）の、空いている日にちです"));
  var body=E("div");c.appendChild(body);body.appendChild(E("p","msg","空いている日にちを、調べています…"));
  var back=E("button","sub","質問に戻る");back.type="button";back.onclick=function(){track("押した","予約","質問に戻る");ask("q3")};ov.appendChild(back);ov.scrollTop=0;
  loadSlots().then(function(slots){body.textContent="";
    if(!slots.length){body.appendChild(E("p","msg","ただいま、選べる日にちがありません。「質問に戻る」から「メールで相談する」を選んで、ご希望の日にちをお知らせください。"));return}
    var by={},order=[];slots.forEach(function(iso){var t=jst(iso),k=t.m+"/"+t.d+"（"+t.w+"）";if(!by[k]){by[k]=[];order.push(k)}by[k].push(iso)});
    if(!REAL)body.appendChild(E("p","pt","※ 確認用のため、例の日にちを並べています。予約は入りません。"));
    body.appendChild(E("h4","","① お話しする日を選ぶ"));var tw=E("div"),aw=E("div"),fw=E("div"),day=null,time=null,iso=null,tb=null;
    chips(body,order.map(function(k){return[k,k]}),function(k){track("押した","日にち",k);day=k;iso=null;tw.textContent="";aw.textContent="";fw.textContent="";
      tw.appendChild(E("h4","","② 始まる時間を選ぶ（約60分・オンライン）"));
      chips(tw,by[k].map(function(x){return[hm(jst(x)),x]}),function(x){iso=x;time=hm(jst(x));track("押した","時間",day+" "+time);aw.textContent="";fw.textContent="";
        aw.appendChild(E("h4","","③ 今のお立場に、いちばん近いものはどれですか？"));
        chips(aw,TACHIBA.map(function(x){return[x,x]}),function(x){tb=x;track("押した","立場",x);form()})})});
    body.appendChild(tw);body.appendChild(aw);body.appendChild(fw);
    function fld(l,t,ac){var d=E("label","fld",l),i=E("input");i.type=t;if(ac)i.autocomplete=ac;d.appendChild(i);return[d,i]}
    function form(){if(fw.firstChild){return}
      fw.appendChild(E("h4","","④ 最後に、連絡先だけ教えてください"));var s=fld("姓","text","family-name"),g=fld("名","text","given-name"),e=fld("メールアドレス","email","email"),p=fld("携帯番号","tel","tel");
      [s,g,e,p].forEach(function(x){fw.appendChild(x[0])});
      var ok=E("button","main","この日にちで話を聞く"),m=E("p","msg");ok.type="button";fw.appendChild(ok);fw.appendChild(m);fw.appendChild(E("p","pt","ご入力いただいた情報は、面談のご連絡のためだけに使います。"));
      ok.onclick=function(){if(!iso||!tb){m.textContent="日にち・時間・お立場を選んでください。";return}
        if(!s[1].value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e[1].value.trim())||p[1].value.replace(/\D/g,"").length<10){m.textContent="お名前・メールアドレス・携帯番号をご確認ください。";return}
        track("押した","予約する",day+" "+time);
        if(!REAL||PREVIEW){ok.disabled=true;body.textContent="";body.appendChild(E("h4","","お話しする日が決まりました（見本）"));body.appendChild(E("p","msg",day+" "+time+"〜（オンライン・約60分）"));body.appendChild(E("p","pt","※ 見本表示なので、予約もメールも送っていません。"));return}
        ok.disabled=true;m.textContent="日にちを、お取りしています…";
        var note=["会話型の資料（3分ダッシュ）から","立場："+tb,answersText()].join("／").slice(0,480);
        fetch(BOOK,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({type:"mendan",start:iso,name:(s[1].value.trim()+" "+g[1].value.trim()).trim(),email:e[1].value.trim(),phone:p[1].value.trim(),note:note,nick:"",src:location.pathname.slice(0,200)})})
          .then(function(r){return r.json()}).then(function(x){
            if(x&&x.ok){track("予約","できた",day+" "+time);S.booked=x.when||(day+" "+time);save();body.textContent="";body.appendChild(E("h4","","お話しする日が決まりました"));body.appendChild(E("p","msg",S.booked+"（オンライン・約60分）"));body.appendChild(E("p","","確認のメールと、Zoomの入り方をお送りしました。当日、お話しできるのを楽しみにしています。"));back.hidden=true;return}
            track("予約","できなかった",(x&&x.error)||"");ok.disabled=false;m.textContent=x&&x.error==="taken"?"選ばれた時間は、たった今うまりました。おそれいりますが、別の時間をお選びください。":"うまく送れませんでした。入力をご確認のうえ、もう一度お試しください。"})
          .catch(function(){ok.disabled=false;m.textContent="通信がうまくいきませんでした。もう一度お試しください。"})}}
  }).catch(function(){body.textContent="";body.appendChild(E("p","msg","空いている日にちを読み込めませんでした。少し時間をおいて、もう一度開いてください。"))})}

/* それまでの答え（予約とメール相談のメモに入れる） */
function answersText(){function lab(q){var a=S.ans[q];return a?(Q[q].o.filter(function(o){return o[1]===a}).map(function(o){return o[0]})[0]||""):""}
  return["予想："+lab("q1"),"気になること："+lab("q2")].join("／")}

/* ---- メールで相談する（2026-11-30）：名前・メール・相談したいこと → 三浦にお知らせメール＋シートの「メール相談」タブ。
   送り先は予約と同じ Apps Script（KAIWA_ASK があればそちら）。?preview=1 と見本の時は送らない ---- */
var ASK=window.KAIWA_ASK||(REAL?BOOK:"");
var TOPICS=["始めるお金のこと","仕事の中身","人を雇うこと","家族のこと","時期のこと","ほかのこと"];
function mailForm(){ov.textContent="";ov.className="ov bk";ov.hidden=false;var c=E("div","bkc");ov.appendChild(c);
  c.appendChild(E("p","bh","メールで相談する"));c.appendChild(E("p","bs","書いていただいた内容に、三浦からメールでお返事します"));
  function F(l,tag,type,ac){var d=E("label","fld",l),i=E(tag);if(type)i.type=type;if(ac)i.autocomplete=ac;d.appendChild(i);c.appendChild(d);return i}
  var nm=F("お名前","input","text","name"),em=F("メールアドレス","input","email","email"),se=F("相談したいこと","select");
  TOPICS.forEach(function(t){se.appendChild(E("option","",t))});
  var S2=S.ans.q2&&Q.q2.o.filter(function(o){return o[1]===S.ans.q2})[0];if(S2){var map={"お店を始める時に、最初に払うお金":"始めるお金のこと","働いてくれるスタッフが見つかるか":"人を雇うこと","家族との生活":"家族のこと"};if(map[S2[0]])se.value=map[S2[0]]}
  var ta=F("くわしく（自由に書けます）","textarea");ta.rows=4;ta.maxLength=2000;
  var hp=E("input","hpf");hp.type="text";hp.tabIndex=-1;hp.autocomplete="off";hp.setAttribute("aria-hidden","true");c.appendChild(hp);   /* 人には見えない欄（機械の送信よけ） */
  var ok=E("button","main","この内容で送る"),m=E("p","msg");ok.type="button";c.appendChild(ok);c.appendChild(m);
  c.appendChild(E("p","pt","ご入力いただいた情報は、このご相談のお返事のためだけに使います。"));
  var back=E("button","sub","質問に戻る");back.type="button";back.onclick=function(){track("押した","メール相談","質問に戻る");ask("q3")};ov.appendChild(back);ov.scrollTop=0;
  ok.onclick=function(){var name=nm.value.trim(),mail=em.value.trim();
    if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)){m.textContent="お名前とメールアドレスをご確認ください。";return}
    track("押した","メール相談","送る："+se.value);
    function sent(pv){track("メール相談","送った",se.value);S.asked=1;save();c.textContent="";c.appendChild(E("p","bh","お送りしました"));
      c.appendChild(E("p","msg","ご相談、ありがとうございます。三浦から、メールでお返事します。"));
      if(pv)c.appendChild(E("p","pt","※ 見本表示なので、実際には送っていません。"));
      back.textContent="面談の日にちも見てみる";back.onclick=function(){track("押した","メール相談のあと","日にちを見る");S.ans.q3="日にちを選ぶ";save();if(BOOK)booking();else ask("q3")}}
    if(!ASK||PREVIEW){ok.disabled=true;sent(true);return}
    ok.disabled=true;m.textContent="お送りしています…";
    fetch(ASK,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({kind:"soudan",k:TOKEN,sid:SID,name:name.slice(0,40),mail:mail.slice(0,120),topic:se.value,text:ta.value.trim().slice(0,2000),answers:answersText(),page:location.pathname.slice(0,120),from:FROM,hp:hp.value})})
      .then(function(r){return r.json()}).then(function(x){if(x&&x.ok){sent(false);return}
        track("メール相談","送れなかった",(x&&x.error)||"");ok.disabled=false;
        m.textContent=x&&x.error==="many"?"続けて送られたため、少し時間をおいてから、もう一度お試しください。":"うまく送れませんでした。入力をご確認のうえ、もう一度お試しください。"})
      .catch(function(){track("メール相談","送れなかった","通信");ok.disabled=false;m.textContent="通信がうまくいきませんでした。もう一度お試しください。"})}}

/* ---- 見た動画は小さく畳んで、見返せる（下に置くので、今の動画の位置は動かない） ---- */
var pastN=0;
function addPast(id){if(document.querySelector('.pastv[data-id="'+id+'"]'))return;pastN++;
  var d=document.createElement("details");d.className="pastv";d.dataset.id=id;
  var s=document.createElement("summary");s.textContent=pastN+"本目の動画を、もう一度見る";d.appendChild(s);
  d.addEventListener("toggle",function(){if(d.open)track("押した","見返す",id);if(d.open&&!d.querySelector("video")){var pv=document.createElement("video");pv.src=src(id);pv.controls=true;pv.playsInline=true;pv.preload="metadata";
      pv.addEventListener("play",function(){v.pause();if(!NEEDG)try{pv.volume=VOL}catch(e){}});d.appendChild(pv)}
    if(!d.open){var x=d.querySelector("video");if(x)x.pause()}});
  $("past").appendChild(d)}

/* ---- はじめ：長さの一覧と字幕を読んでから、入口か続きを出す ---- */
var ids=Object.keys(NEXT);
getJSON("media/list.json").then(function(l){LEN=l}).catch(function(){}).then(function(){
  return Promise.all(ids.map(function(id){return getJSON("media/"+id+".json").then(function(j){CAP[id]=j}).catch(function(){})}))
}).then(function(){
  S.seen.forEach(function(id){if(id!==S.at)addPast(id)});
  if(S.at==="q0"||S.at==="stop"){S.at="q0";load_("d1");ask("q0")}         /* d1 を先に読み込んでおく＝押してすぐ始まる */
  else if(LEN[S.at]){load_(S.at);play.hidden=false}                       /* 続きから（画面では何も言わない） */
  else if(Q[S.at]){var last=S.last||S.seen[S.seen.length-1];if(last){load_(last);v.addEventListener("loadedmetadata",function f(){v.removeEventListener("loadedmetadata",f);v.currentTime=Math.max(0,v.duration-.1)});capShow(-1)}ask(S.at);if(TAG[last]&&TAG[last].after===S.at)tagAt(last,1e9)}
  bar();track("開いた",S.seen.length?"続きから":"はじめて",S.at)});
window.addEventListener("resize",bar);
/* 途中でやめた所：画面を離れた時に、今いる所（動画なら何秒目か）を残す */
var away=false;function leave(){if(away)return;away=true;track("離れた",S.at,LEN[S.at]?Math.round(v.currentTime||0)+"秒目":"")}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")leave();else if(away){away=false;track("戻ってきた",S.at)}});
window.addEventListener("pagehide",leave);
window.__v3={S:function(){return S},v:v};window.__load=function(id){cur=null;var same=v.getAttribute("src")===src(id);load_(id);return same?Promise.resolve():new Promise(function(r){v.addEventListener("loadedmetadata",function(){r()},{once:true})})};   /* 確かめる用 */
})();
