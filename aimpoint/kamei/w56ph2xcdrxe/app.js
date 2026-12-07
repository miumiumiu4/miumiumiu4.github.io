/* 会話型の加盟資料 v3「3分ダッシュ」と「フルコース」：動画で進む骨組み（2026-11-30）
   道（質問の文・ボタン・流れる動画）は michi.js の表だけで決まる。ここは表を読んで動かすだけ。
   動画は画面の中に1本（同じ <video> を入れ替える）。字幕は media/◯◯.json（動画担当の time_detail.json と同じ形）。
   本物の動画が来たら media/ のファイルを置き換えて tools/prep_media.py を1回動かすだけ。 */
(function(){
"use strict";
var QS=new URLSearchParams(location.search);
var KEY="kaiwa_v3b";
var ICON={"三浦":"chara/miura.jpg","大和":"chara/yamato.svg"};          /* 話し手の丸アイコン（差し替えやすく） */
var FULL={"三浦":"三浦（代表）","大和":"大和（三浦の息子）"};           /* 最初の1回だけの呼び名 */
var M=window.MICHI,Q=M.Q,TAG=M.TAG||{},ASK_BEFORE=Math.max(2,.3*(+QS.get("fast")||1));   /* ふつうは2秒前。確かめる時の早送りでも取りこぼさない */
/* フルコースを開けるか（できるまでは、公開版の「もう少しくわしく見る」は MORE の住所へ） */
var FULLON=!!window.KAIWA_FULL||QS.get("full")==="1";
function isEntry(id){return id==="q0"||id==="qc"||id==="qf"||id==="qf2"}
var MIDSNAP=null;   /* 12/1：途中まで見た端末も、まず入口（はい／いいえ）から。続きの場所はここに取っておく */
function qd(qid){var q=Q[qid];if(!q.same)return q;var b=Q[q.same];
  return{r:q.r,t:b.t,line:b.line,o:q.o.map(function(o){var x=b.o[o[0]];return[x[0],o[1],x[2]]})}}
function lab(qid){var i=S.ans[qid];return typeof i==="number"&&Q[qid]?qd(qid).o[i][0]:""}
/* 行き先の文字 → {clips:[{id,skip}],then} か {sp:"book"} */
function parse(go){if(Q[go])return{clips:[],then:go};var m=go.split(">");if(m.length<2)return{sp:go};
  return{then:m[1],clips:m[0].split("+").map(function(c){var skip=c.charAt(0)==="~";c=c.replace(/^~/,"");
    return{skip:skip,id:c.replace(/\{(\w+)\}/g,function(_,k){return S.code[k]==null?"{"+k+"}":S.code[k]})}})}}
function aft(g,at){return [].concat(g.after).indexOf(at)>=0}
function tagAt(id,t){var g=TAG[id],el=document.getElementById("tag");if(!g){if(!(S.last&&TAG[S.last]&&aft(TAG[S.last],S.at)))el.hidden=true;return}
  var L=(CAP[id]||{}).lines||[],s=Infinity;for(var i=0;i<L.length;i++)if(L[i].caption.indexOf(g.from)>=0){s=L[i].start;break}
  el.textContent=g.text;el.hidden=t<s-.05}   /* 質問のテロップは、動画が終わる2秒前から */

/* ---- 音量：10のうち3。ページから音量を変えられない端末（iPhoneなど）は、音を0.3倍にした写し（media/q/） ---- */
var VOL=.3,NEEDG=(function(){if(QS.get("gain")==="0")return false;if(QS.get("gain")==="1")return true;try{var t=document.createElement("video");t.volume=.3;return Math.abs(t.volume-.3)>.05}catch(e){return true}})();
var VQ=window.KAIWA_V?"?v="+window.KAIWA_V:"";   /* 公開の時だけ、住所の印（古い動画が覚えられているのを避ける） */
function src(id){return (DIRMAP[id]||"media/")+(NEEDG?"q/":"")+id+".mp4"+VQ}
function quiet(){if(!NEEDG){try{v.volume=VOL}catch(e){}}}
var FASTQ=+QS.get("fast")||0,RATE=FASTQ||1;   /* 見る人が選べる速さ：1倍・1.25倍・1.5倍（?fast は確かめる時だけ） */
/* 出し分け（build_variants.py が入れる）：BOOK＝予約の仕組みの住所／"sample"＝例の日にち（送らない）／空＝準備中。MORE＝「もう少しくわしく見る」の行き先／空＝準備中 */
var BOOK=window.KAIWA_BOOK||"",MORE=window.KAIWA_MORE||"";
/* ---- 押したボタンの記録（画面では何も言わない）。送り先は予約の仕組みと同じ。端末ごとのでたらめな番号でつなぐ ---- */
var LOG=window.KAIWA_LOG||(BOOK&&BOOK!=="sample"?BOOK:""),SID=(function(){var k="kaiwa_sid",x="";try{x=localStorage.getItem(k)||""}catch(e){}
  if(!/^[a-z0-9]{16}$/.test(x)){var a=new Uint8Array(16),c="abcdefghijkmnpqrstuvwxyz23456789";try{crypto.getRandomValues(a)}catch(e){for(var i=0;i<16;i++)a[i]=Math.random()*256}x="";for(var j=0;j<16;j++)x+=c.charAt(a[j]%c.length);try{localStorage.setItem(k,x)}catch(e){}}return x})();
var FROM=(QS.get("utm_source")||QS.get("from")||"")+(document.referrer?"｜"+document.referrer.slice(0,120):""),lastT=Date.now();
/* テストの端末：?test=1 で開いたら、その端末の記録には「テスト」の印（あとで印のある行だけ消す） */
var TEST=(function(){try{if(QS.get("test")==="1")localStorage.setItem("kaiwa_test","1");return localStorage.getItem("kaiwa_test")==="1"}catch(e){return QS.get("test")==="1"}})();
function track(type,key,val){if(!LOG)return;var now=Date.now(),b=JSON.stringify({test:TEST,sid:SID,page:(window.MICHI&&S?M[route()].name:""),src:FROM,k:(QS.get("k")||"").slice(0,40),ua:navigator.userAgent.slice(0,120),
  ev:{t:new Date(now).toISOString(),type:type,key:key,val:val==null?"":String(val),sec:Math.round((now-lastT)/1000)}});lastT=now;
  try{if(!(navigator.sendBeacon&&navigator.sendBeacon(LOG,new Blob([b],{type:"text/plain"}))))fetch(LOG,{method:"POST",mode:"no-cors",keepalive:true,headers:{"Content-Type":"text/plain"},body:b})}catch(e){}}   /* 確かめる時だけ ?fast=16 */

var $=function(i){return document.getElementById(i)};
var v=$("v"),ov=$("ov"),play=$("play"),stage=$("stage");
var LEN={},CAP={},DIRMAP={},S=load();
/* 12/8 試し（?koe=1 の時だけ）：1問目の答えのあと「答えは896万円」まで流して、計算の説明（d2aの残りとd2b）の代わりに先輩の声25秒→2問目。
   記録では、1問目に答えた42人のうち2問目まで行ったのは29人（12/5〜12/7）。説明の93秒で離れている */
var KOE=QS.get("koe")==="1";
Q.qk={r:"dash",t:"ゼロから始めた先輩は、いま、こうなっています",o:[["次の質問へ進む","q2"]],
  koe:{v:"mkqBiCNi0JY",s:735,e:759,who:"悟さん・風花さん",cap:"ゼロから始めて3年目。今年は1〜3月だけで売上が約4,000万円（ご本人のお話。同じ結果をお約束するものではありません）"}};
if(KOE){M.CUT.dash={d2a300:10.2,d2a600:10.2,d2a900:9.8};
  Q.q1.o=Q.q1.o.map(function(o){return[o[0],o[1].replace("+d2b>q2",">qk"),o[2]]})}

function load(force){if(!force)try{var s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&s.at&&s.seenR)return s}catch(e){}return{at:"q0",t:0,ans:{},code:{},seen:[],seenR:{dash:[],full:[]},named:{},pct:{dash:0,full:0},chain:[],ci:0,then:"",last:"",route:"dash"}}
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
  y.open=false;y.hidden=!L.length||isEntry(S.at)}

/* ---- 進み具合の棒と「あと約◯分」（道ごと。フルコースに入ったら、棒はフルコースの分で0から） ---- */
function len(id){if(LEN[id]!=null)return cutOf(id)||LEN[id];var m=id.match(/^(.*)\{\w+\}(.*)$/);if(!m)return 0;
  var a=Object.keys(LEN).filter(function(k){return k.indexOf(m[1])===0&&k.length>m[1].length+m[2].length&&k.slice(k.length-m[2].length)===m[2]});
  return a.length?a.reduce(function(x,k){return x+LEN[k]},0)/a.length:0}
function seen(id){return S.seen.indexOf(id)>=0}
function restQ(qid,depth){depth=depth||0;if(!Q[qid]||depth>12)return 0;if(qid===M[Q[qid].r].end)return 0;var sum=0,n=0;
  qd(qid).o.forEach(function(x){var p=parse(x[1]);if(p.sp)return;n++;sum+=p.clips.reduce(function(a,c){return a+(c.skip&&seen(c.id)?0:len(c.id))},0)+restQ(p.then,depth+1)});
  return n?sum/n:0}
function route(){return Q[S.at]?Q[S.at].r:S.route||"dash"}
function bar(){var r=route(),rem,t=0;
  var w0=(S.seenR[r]||[]).reduce(function(x,id){return x+(id===S.at?0:(LEN[id]||0))},0);
  if(LEN[S.at]){t=cur===S.at&&v.duration&&!isNaN(v.duration)?v.currentTime:S.t||0;rem=Math.max(0,LEN[S.at]-t);
    for(var i=S.ci+1;i<S.chain.length;i++)rem+=LEN[S.chain[i]]||0;rem+=restQ(S.then)}
  else rem=restQ(S.at==="stop"?"q0":S.at);
  var el=w0+t,p=el+rem>0?el/(el+rem):0;if(S.at===M[r].end)p=1;
  S.pct[r]=Math.max(p,S.pct[r]||0);p=S.pct[r];
  var vb=document.querySelector("#top .ver");if(vb&&!vb.querySelector("button"))courseBtns(vb);if(vb)[].forEach.call(vb.children,function(b){b.setAttribute("aria-pressed",String(b.dataset.r===r))});
  $("bar").style.width=(p*100)+"%";var w=$("walker");w.style.left="calc("+p+" * (100% - "+(w.offsetWidth||60)+"px))";
  $("left").textContent=rem>=15?"あと約"+Math.max(1,Math.round(rem/60))+"分":""}

/* ---- 質問のテロップ（画面の動画の上。画面は動かない） ---- */
function ask(qid){if(Q[qid]&&Q[qid].koe)return koeShow(qid);var q=qd(qid);ov.textContent="";var entry=isEntry(qid);ov.className="ov"+(entry?" full":"");ov.dataset.q=qid;
  /* お店のキャラクター（しゃべらない）：入口は hello、最後の面談の質問は guts、ほかの質問は think */
  var hd=document.createElement("div");hd.className="qh";var ci=document.createElement("img");ci.className="chq";ci.alt="";
  ci.src="chara/"+(entry?"hello":qid===M[q.r].end?"guts":"think")+".svg";
  var h=document.createElement("p");h.className="qt";h.textContent=q.t;hd.appendChild(h);hd.appendChild(ci);ov.appendChild(hd);
  if(q.line){var l=document.createElement("p");l.className="line";l.textContent=q.line;ov.appendChild(l)}
  if(MIDSNAP&&(qid==="qc"||qid==="qf2")){var rb=document.createElement("button");rb.type="button";rb.textContent="前回の続きから見る";
    rb.onclick=function(){track("押した","入口","前回の続きから見る");S=MIDSNAP;MIDSNAP=null;save();resume(true)};ov.appendChild(rb)}
  q.o.forEach(function(o,i){var b=document.createElement("button");b.type="button";b.textContent=o[0];if(o[2]==="sub"||MIDSNAP&&(qid==="qc"||qid==="qf2"))b.className="sub";
    b.onclick=function(){choose(qid,i)};ov.appendChild(b)});
  ov.hidden=false;
  if(qid===M[q.r].end){S.pct[q.r]=1;save();bar()}}   /* 最後の質問（面談）が見えたら、棒は端まで */
/* 最後の動画が終わる2秒前に質問が出て、終わる前に押された時も、その動画は見終わった扱い（棒が100%まで行く） */
function finish(qid){if(S.at===qid||!LEN[S.at])return;var done=S.at;S.at=qid;S.last=done;S.t=0;addPast(done);save()}
function choose(qid,i){var o=qd(qid).o[i],go=o[1];
  if(MIDSNAP&&isEntry(qid)){if(go==="stop"||Q[go]||qid==="qf"&&i===0)track("押した",qid+"："+qd(qid).t.slice(0,30),o[0]);
    if(go==="stop"){S=MIDSNAP;MIDSNAP=null;save();ov.textContent="";ov.appendChild(E("p","qt","いつでもこのページから見られます"));return}   /* いいえ：続きの場所は消さない */
    if(qid==="qf"&&i===0){ask("qf2");return}
    if(Q[go]){ask(go);return}                                                  /* はい → コースを選ぶ画面（続きの印つき） */
    track("選び直した","入口",o[0]);MIDSNAP=null;fresh()}                       /* コースを選んだ＝最初から */
  finish(qid);track("押した",qid+"："+qd(qid).t.slice(0,30),o[0]);
  S.ans[qid]=i;if(o[2]&&o[2]!=="sub")S.code[qid]=o[2];
  if(go==="more"){if(FULLON)go=M.full.start;else if(MORE){save();location.href=MORE;return}else go="soon"}
  if(go==="book"){if(BOOK){save();bar();booking();return}go="soon"}
  if(go==="mail"){if(LOG){save();bar();mailForm();return}go="soon"}
  if(go==="yt"&&M.YT){save();bar();ytOpen();return}
  if(go==="v3"&&window.KAIWA_V3){save();var u=window.KAIWA_V3+"?from=dash"+(S.code.q2?"&w="+S.code.q2:"")+(S.code.f2?"&n="+S.code.f2:"")+(QS.get("k")?"&k="+encodeURIComponent(QS.get("k").slice(0,12)):"")+(TEST?"&test=1":"");location.href=u;return}   /* 12/6 面談前決着メソッド v3 へ */
  if(go==="soon"){var s=ov.querySelector(".soon");if(!s){s=document.createElement("p");s.className="soon";ov.appendChild(s)}s.textContent="「"+o[0]+"」は準備中です";save();bar();return}
  if(go==="stop"){ov.textContent="";var p=document.createElement("p");p.className="qt";p.textContent="いつでもこのページから見られます";ov.appendChild(p);S.at="stop";save();bar();return}
  var r=parse(go),clips=r.clips.filter(function(c){return!(c.skip&&seen(c.id))}).map(function(c){return c.id});
  if(Q[r.then].r!==S.route&&!isEntry(qid)){S.pos=S.pos||{};S.pos[S.route]={at:qid,chain:[],ci:0,then:"",t:0,last:S.last}}
  S.route=Q[r.then].r;
  if(!clips.length){S.at=r.then;save();ask(r.then);bar();return}
  S.chain=clips;S.ci=0;S.then=r.then;start(clips[0],true)}

/* ---- 動画を始める（押した指の動きの中で play を呼ぶ＝iPhoneでも音が出る） ---- */
var sb=null;
function soundBtn(){if(sb)return;sb=document.createElement("button");sb.type="button";sb.className="sound";sb.textContent="音を出して見る";
  sb.onclick=function(){v.muted=false;quiet();v.currentTime=0;v.play();sb.remove();sb=null};stage.appendChild(sb)}
function tryPlay(){quiet();v.muted=false;v.playbackRate=RATE;var p=v.play();
  if(p&&p.catch)p.catch(function(er){if(er&&er.name==="AbortError")return;v.muted=true;var q=v.play();
    var chk=function(){setTimeout(function(){if(v.paused){play.hidden=false}else if(v.muted)soundBtn()},300)};if(q&&q.then)q.then(chk,chk);else chk()})}
function load_(id){if(cur===id)return;cur=id;setMax();shown=-2;curC=CAP[id]?chunks(CAP[id].lines):[];capShow(-1);yomu(id);
  var u=src(id);if(v.getAttribute("src")!==u){v.src=u;v.load()}}
function start(id,doPlay){ov.hidden=true;document.getElementById("tag").hidden=true;$("yomu").hidden=!(CAP[id]||{}).lines;play.hidden=true;if(sb){sb.remove();sb=null}
  var prev=S.at;S.at=id;S.t=0;if(!seen(id))S.seen.push(id);var R=S.seenR[S.route]||(S.seenR[S.route]=[]);if(R.indexOf(id)<0)R.push(id);save();
  if(prev&&LEN[prev]&&prev!==id)addPast(prev);
  load_(id);if(doPlay)tryPlay();bar()}
function lastInChain(){return S.ci>=S.chain.length-1}
/* 道ごとに、動画を途中で切る所（michi.js の CUT）。フルコースの①は、3分ダッシュ向けの最後の問いかけの手前で止める */
var cutWatch=0;function cutOf(id){var c=M.CUT&&M.CUT[S.route];return c&&c[id]||0}
v.addEventListener("timeupdate",function(){if(!LEN[S.at]||cur!==S.at)return;var t=v.currentTime,ct=cutOf(S.at);
  if(ct&&t>=ct-.05){v.pause();endClip();return}
  if(ct&&ct-t<1.5&&!cutWatch){cutWatch=1;(function w(){if(cur!==S.at||v.paused&&v.currentTime<ct-.05){cutWatch=0;return}if(v.currentTime>=ct-.05){cutWatch=0;v.pause();endClip();return}requestAnimationFrame(w)})()}   /* timeupdate は粗いので、切る所の近くは毎コマ見る */
  capAt(t);tagAt(S.at,t);
  if(Math.floor(t)!==Math.floor(S.t||0)){S.t=t;save();bar()}S.t=t;
  var nx=lastInChain()?S.then:null,d=v.duration||LEN[S.at];if(nx&&!ct&&d-t<=ASK_BEFORE&&ov.hidden)ask(nx)});
function endClip(){if(!LEN[S.at]||cur!==S.at)return;
  if(!lastInChain()){S.ci++;start(S.chain[S.ci],true);return}          /* 出だし＋本編、②A→②B、③A→③B は質問なしで続けて */
  var nx=S.then;if(ov.hidden||ov.dataset.q!==nx)ask(nx);finish(nx);bar()}
v.addEventListener("ended",endClip);
/* ?koe=1 の試しの間だけ：動画が本当に始まったか・再生ボタンで止まったか・何秒で離れたか を記録（最初の動画 d1 の間に28人中17人が何も押さずに離れているため） */
if(KOE){var VS={};v.addEventListener("playing",function(){if(LEN[S.at]&&!VS[S.at]){VS[S.at]=1;track("見た","動画",S.at+" 始まった")}});
  new MutationObserver(function(){if(!play.hidden&&LEN[S.at])track("見た","動画",S.at+" 再生ボタンで止まった")}).observe(play,{attributes:true,attributeFilter:["hidden"]});
  var LEFT=0;addEventListener("pagehide",function(){if(LEFT)return;LEFT=1;track("離れた","動画",S.at+" "+(LEN[S.at]&&cur===S.at?Math.round(v.currentTime)+"秒":""))})}
v.addEventListener("loadedmetadata",function(){v.playbackRate=RATE;if(LEN[S.at]&&cur===S.at&&S.t&&Math.abs(v.currentTime-S.t)>.5&&S.t<(cutOf(S.at)||v.duration)-.3)v.currentTime=S.t;bar()});
play.onclick=function(){play.hidden=true;tryPlay()};
/* ---- 動画の下の操作：−10秒／一時停止・再生／＋10秒／速さ（1倍→1.25倍→1.5倍） ---- */
var RATES=[1,1.25,1.5];if(!FASTQ&&RATES.indexOf(S.rate)>=0)RATE=S.rate;
function ctlShow(){if(YTON)return ytShow();var on=!!LEN[S.at]&&cur===S.at;$("ctl").classList.toggle("off",!on);$("cp").textContent=v.paused?"▶ 再生":"⏸ 止める";$("cp").setAttribute("aria-label",v.paused?"再生":"止める");
  $("cr").textContent="速さ "+(FASTQ?1:RATE).toFixed(RATE===1.25?2:1)+"倍"}
$("cp").onclick=function(){if(YTON)return ytCtl("cp");if(!LEN[S.at])return;if(v.paused){play.hidden=true;tryPlay();track("押した","操作","再生")}else{v.pause();track("押した","操作","止めた")}};
$("cb").onclick=function(){if(YTON)return ytCtl("cb");if(!LEN[S.at])return;v.currentTime=Math.max(0,v.currentTime-10);track("押した","操作","10秒もどった")};
$("cf").onclick=function(){if(YTON)return ytCtl("cf");if(!LEN[S.at])return;v.currentTime=Math.min((cutOf(S.at)||v.duration||LEN[S.at])-.05,v.currentTime+10);track("押した","操作","10秒すすんだ")};
$("cr").onclick=function(){var i=(RATES.indexOf(RATE)+1)%RATES.length;RATE=FASTQ||RATES[i];if(!FASTQ){S.rate=RATES[i];save()}v.playbackRate=RATE;if(YTON&&YTP&&YTP.setPlaybackRate)YTP.setPlaybackRate(RATE);ctlShow();track("押した","操作","速さ"+RATES[i]+"倍")};
["play","pause","loadedmetadata","emptied"].forEach(function(n){v.addEventListener(n,ctlShow)});
v.addEventListener("click",function(){$("cp").onclick()});   /* 動画そのものを押しても止まる／再生 */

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
function booking(){ov.hidden=false;ov.textContent="";ov.className="ov bk";var c=E("div","bkc");ov.appendChild(c);
  c.appendChild(E("p","bh","お話しする日を選ぶ"));c.appendChild(E("p","bs","加盟の個別面談（オンライン・約60分）の、空いている日にちです"));
  var body=E("div");c.appendChild(body);body.appendChild(E("p","msg","空いている日にちを、調べています…"));
  var back=E("button","sub","質問に戻る");back.type="button";back.onclick=function(){ask(S.at)};ov.appendChild(back);ov.scrollTop=0;
  loadSlots().then(function(slots){body.textContent="";
    if(!slots.length){body.appendChild(E("p","msg","ただいま、選べる日にちがありません。「質問に戻る」から「メールで相談する」を選んで、ご希望の日にちをお知らせください。"));return}
    var by={},order=[];slots.forEach(function(iso){var t=jst(iso),k=t.m+"/"+t.d+"（"+t.w+"）";if(!by[k]){by[k]=[];order.push(k)}by[k].push(iso)});
    if(!REAL)body.appendChild(E("p","pt","※ 確認用のため、例の日にちを並べています。予約は入りません。"));
    body.appendChild(E("h4","","① お話しする日を選ぶ"));var tw=E("div"),aw=E("div"),fw=E("div"),day=null,time=null,iso=null,tb=null;
    chips(body,order.map(function(k){return[k,k]}),function(k){day=k;iso=null;tw.textContent="";aw.textContent="";fw.textContent="";
      tw.appendChild(E("h4","","② 始まる時間を選ぶ（約60分・オンライン）"));
      chips(tw,by[k].map(function(x){return[hm(jst(x)),x]}),function(x){iso=x;time=hm(jst(x));aw.textContent="";fw.textContent="";
        aw.appendChild(E("h4","","③ 今のお立場に、いちばん近いものはどれですか？"));
        chips(aw,TACHIBA.map(function(x){return[x,x]}),function(x){tb=x;form()})})});
    body.appendChild(tw);body.appendChild(aw);body.appendChild(fw);
    function fld(l,t,ac){var d=E("label","fld",l),i=E("input");i.type=t;if(ac)i.autocomplete=ac;d.appendChild(i);return[d,i]}
    function form(){if(fw.firstChild){return}
      fw.appendChild(E("h4","","④ 最後に、連絡先だけ教えてください"));var s=fld("姓","text","family-name"),g=fld("名","text","given-name"),e=fld("メールアドレス","email","email"),p=fld("携帯番号","tel","tel");
      [s,g,e,p].forEach(function(x){fw.appendChild(x[0])});
      var ok=E("button","main","この日にちで話を聞く"),m=E("p","msg");ok.type="button";fw.appendChild(ok);fw.appendChild(m);fw.appendChild(E("p","pt","ご入力いただいた情報は、面談のご連絡のためだけに使います。"));
      ok.onclick=function(){if(!iso||!tb){m.textContent="日にち・時間・お立場を選んでください。";return}
        if(!s[1].value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e[1].value.trim())||p[1].value.replace(/\D/g,"").length<10){m.textContent="お名前・メールアドレス・携帯番号をご確認ください。";return}
        if(!REAL){m.textContent="確認用のため、予約は入りません。";ok.disabled=true;return}
        ok.disabled=true;m.textContent="日にちを、お取りしています…";
        var note=["会話型の資料（"+M[route()].name+"）から","立場："+tb,"予想："+lab("q1"),"気になること："+(lab("f5")||lab("q2"))].join("／").slice(0,480);
        fetch(BOOK,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({type:"mendan",start:iso,name:(s[1].value.trim()+" "+g[1].value.trim()).trim(),email:e[1].value.trim(),phone:p[1].value.trim(),note:note+"／端末の番号："+SID,nick:"",src:(location.pathname+(FROM?"／"+FROM:"")).slice(0,200),test:TEST})})
          .then(function(r){return r.json()}).then(function(x){
            if(x&&x.ok){S.booked=x.when||(day+" "+time);save();track("予約した","面談",S.booked);body.textContent="";var gi=E("img","chdone");gi.src="chara/guts.svg";gi.alt="";body.appendChild(gi);body.appendChild(E("h4","","お話しする日が決まりました"));body.appendChild(E("p","msg",S.booked+"（オンライン・約60分）"));body.appendChild(E("p","","確認のメールと、Zoomの入り方をお送りしました。当日、お話しできるのを楽しみにしています。"));back.hidden=true;return}
            ok.disabled=false;m.textContent=x&&x.error==="taken"?"選ばれた時間は、たった今うまりました。おそれいりますが、別の時間をお選びください。":"うまく送れませんでした。入力をご確認のうえ、もう一度お試しください。"})
          .catch(function(){ok.disabled=false;m.textContent="通信がうまくいきませんでした。もう一度お試しください。"})}}
  }).catch(function(){body.textContent="";body.appendChild(E("p","msg","空いている日にちを読み込めませんでした。少し時間をおいて、もう一度開いてください。"))})}


/* ---- もっと詳しい動画（YouTube をページの中で流す。YouTube へは飛べない：題・ロゴ・関連動画は押せない覆い、操作は下の自前のボタン） ---- */
var YTON=false,YTP=null,YTT=0,YTQ={},ytBox=null;
function ytShow(){$("ctl").classList.remove("off");var pl=YTP&&YTP.getPlayerState&&YTP.getPlayerState()===1;$("cp").textContent=pl?"⏸ 止める":"▶ 再生";$("cr").textContent="速さ "+RATE.toFixed(RATE===1.25?2:1)+"倍"}
function ytCtl(k){if(!YTP||!YTP.getCurrentTime)return;var t=YTP.getCurrentTime();
  if(k==="cp"){if(YTP.getPlayerState()===1){YTP.pauseVideo();track("押した","詳しい動画","止めた")}else{YTP.playVideo();track("押した","詳しい動画","再生")}}
  if(k==="cb"){YTP.seekTo(Math.max(0,t-10),true);track("押した","詳しい動画","10秒もどった")}
  if(k==="cf"){YTP.seekTo(Math.min(YTP.getDuration()-3,t+10),true);track("押した","詳しい動画","10秒すすんだ")}
  setTimeout(ytShow,300)}
function ytOpen(){try{v.pause()}catch(e){}YTON=true;ov.hidden=true;$("tag").hidden=true;$("yomu").hidden=true;capShow(-1);document.body.classList.add("ytmode");track("押した","詳しい動画","開いた");
  ytBox=E("div","ytbox");var fr=E("div","ytfr");fr.id="ytp";ytBox.appendChild(fr);
  var cover=E("div","ytcover");ytBox.appendChild(cover);
  var big=E("button","ytplay","▶ 動画を再生する");big.type="button";ytBox.appendChild(big);stage.appendChild(ytBox);
  var bar=E("div","ytbar");var bk=E("button","main","個別面談の日にちを選ぶ"),ml=E("button","sub","メールで相談する"),bb=E("button","sub","資料にもどる");bk.type=ml.type=bb.type="button";
  bk.onclick=function(){track("押した","詳しい動画","個別面談の日にちを選ぶ");ytClose();if(BOOK)booking();else ask(S.at)};
  ml.onclick=function(){track("押した","詳しい動画","メールで相談する");ytClose();if(LOG)mailForm();else ask(S.at)};
  bb.onclick=function(){track("押した","詳しい動画","資料にもどる");ytClose();ask(S.at)};
  bar.appendChild(bk);var sm=E("div","ytsm");sm.appendChild(ml);sm.appendChild(bb);bar.appendChild(sm);document.body.appendChild(bar);
  big.onclick=function(){big.hidden=true;if(YTP&&YTP.playVideo)YTP.playVideo();
    setTimeout(function(){if(YTP&&YTP.getPlayerState&&YTP.getPlayerState()!==1){cover.classList.add("tap")}},1500)};   /* 端末によっては動画の中を1回押さないと始まらない：真ん中だけ押せるようにする（題とロゴは押せないまま） */
  function mk(){YTP=new YT.Player("ytp",{host:"https://www.youtube-nocookie.com",videoId:M.YT.id,width:"100%",height:"100%",
    playerVars:{controls:0,rel:0,disablekb:1,fs:0,modestbranding:1,playsinline:1,iv_load_policy:3,cc_load_policy:0},
    events:{onReady:function(){try{YTP.setVolume(60);YTP.setPlaybackRate(RATE)}catch(e){}ytShow()},
      onStateChange:function(e){if(e.data===1){big.hidden=true;cover.classList.remove("tap")}ytShow()}}});
    clearInterval(YTT);YTT=setInterval(function(){if(!YTP||!YTP.getDuration)return;var d=YTP.getDuration(),t=YTP.getCurrentTime();if(!d)return;
      [25,50,75].forEach(function(k){if(t/d*100>=k&&!YTQ[k]){YTQ[k]=1;track("見た","詳しい動画",k+"%")}});
      if(t>=d-2.5&&YTP.getPlayerState()===1){YTP.pauseVideo();if(!YTQ[100]){YTQ[100]=1;track("見た","詳しい動画","100%")}ytEnd()}},1000)}   /* 終わる直前に止めて、関連動画を出さない */
  if(window.YT&&YT.Player)mk();else{window.onYouTubeIframeAPIReady=mk;var sc=document.createElement("script");sc.src="https://www.youtube.com/iframe_api";document.head.appendChild(sc)}
  ytShow();window.scrollTo(0,0)}
function ytEnd(){var e=E("div","ytend");e.appendChild(E("p","qt","動画は、ここまでです"));var b=E("button","","個別面談の日にちを選ぶ");b.type="button";b.onclick=function(){ytClose();if(BOOK)booking();else ask(S.at)};e.appendChild(b);ytBox.appendChild(e)}
function ytClose(){YTON=false;clearInterval(YTT);try{YTP&&YTP.destroy&&YTP.destroy()}catch(e){}YTP=null;if(ytBox)ytBox.remove();ytBox=null;var b=document.querySelector(".ytbar");if(b)b.remove();document.body.classList.remove("ytmode");ctlShow()}
/* 先輩の声（?koe=1 の試し）：画面の中に YouTube の切り抜き、下に「次の質問へ」をいつも出す（聞かずに進んでもよい） */
var KP=null,KT=0;
function koeShow(qid){var c=Q[qid].koe;try{v.pause()}catch(e){}ov.hidden=true;$("yomu").hidden=true;capShow(-1);S.at=qid;save();bar();
  var tg=$("tag");tg.textContent=c.who+"｜"+c.cap;tg.hidden=false;
  var box=E("div","ytbox koe");var fr=E("div","ytfr");fr.id="kp";box.appendChild(fr);var cover=E("div","ytcover");box.appendChild(cover);
  box.appendChild(E("p","koeh",Q[qid].t));
  var big=E("button","ytplay","▶ "+c.who+"の声を聞く（"+(c.e-c.s)+"秒）");big.type="button";box.appendChild(big);stage.appendChild(box);document.body.classList.add("koemode");
  var nb=E("div","ytbar koebar"),go=E("button","main",Q[qid].o[0][0]);go.type="button";nb.appendChild(go);document.body.appendChild(nb);
  var st={};function done(){clearInterval(KT);try{KP&&KP.destroy&&KP.destroy()}catch(e){}KP=null;box.remove();nb.remove();tg.hidden=true;document.body.classList.remove("koemode")}
  go.onclick=function(){if(!st.e)track("見た","先輩の声",c.who+" 聞かずに次へ"+(st.s?"（途中）":""));done();choose(qid,0)};
  big.onclick=function(){big.hidden=true;if(KP&&KP.playVideo)KP.playVideo();setTimeout(function(){if(KP&&KP.getPlayerState&&KP.getPlayerState()!==1)cover.classList.add("tap")},1500)};
  function mk(){KP=new YT.Player("kp",{host:"https://www.youtube-nocookie.com",videoId:c.v,width:"100%",height:"100%",
    playerVars:{start:c.s,end:c.e,controls:0,rel:0,disablekb:1,fs:0,modestbranding:1,playsinline:1,iv_load_policy:3,cc_load_policy:0},
    events:{onReady:function(){try{KP.setVolume(70)}catch(e){}},onStateChange:function(e){if(e.data===1){big.hidden=true;cover.classList.remove("tap");if(!st.s){st.s=1;track("見た","先輩の声",c.who+" "+c.s+"秒〜")}}}}});
    clearInterval(KT);KT=setInterval(function(){if(!KP||!KP.getCurrentTime)return;if(KP.getPlayerState()===1&&KP.getCurrentTime()>=c.e-.6){KP.pauseVideo();KP.seekTo(c.s,true);
      if(!st.e){st.e=1;track("見た","先輩の声",c.who+" 最後まで")}big.hidden=false;big.textContent="↺ もう一度聞く";go.classList.add("pulse")}},250)}
  if(window.YT&&YT.Player)mk();else{window.onYouTubeIframeAPIReady=mk;var sc=document.createElement("script");sc.src="https://www.youtube.com/iframe_api";document.head.appendChild(sc)}
  window.scrollTo(0,0)}

/* ---- メールで相談する（日にち選びと同じ場所に出す）。送り先は予約の仕組み。お知らせと受付メールは向こうで ---- */
function mailForm(){ov.hidden=false;ov.textContent="";ov.className="ov bk";var c=E("div","bkc");ov.appendChild(c);
  c.appendChild(E("p","bh","メールで相談する"));c.appendChild(E("p","bs","三浦から、メールでお返事します"));
  function fld(l,t,ac){var d=E("label","fld",l),i=E(t==="area"?"textarea":"input");if(t!=="area")i.type=t;else i.rows=4;if(ac)i.autocomplete=ac;d.appendChild(i);c.appendChild(d);return i}
  var nm=fld("お名前","text","name"),em=fld("メールアドレス","email","email"),tx=fld("ご相談の内容","area");
  var ok=E("button","main","この内容で送る"),m=E("p","msg");ok.type="button";c.appendChild(ok);c.appendChild(m);c.appendChild(E("p","pt","ご入力いただいた情報は、ご相談へのお返事のためだけに使います。"));
  var back=E("button","sub","質問に戻る");back.type="button";back.onclick=function(){ask(S.at)};ov.appendChild(back);ov.scrollTop=0;
  ok.onclick=function(){if(!nm.value.trim()||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())){m.textContent="お名前とメールアドレスをご確認ください。";return}
    ok.disabled=true;m.textContent="お送りしています…";
    fetch(LOG,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({kind:"soudan",sid:SID,page:M[route()].name,src:FROM,name:nm.value.trim(),mail:em.value.trim(),text:tx.value.trim().slice(0,2000),test:TEST})})
      .then(function(r){return r.json()}).then(function(x){if(x&&x.ok){track("メール相談","送った","");c.textContent="";c.appendChild(E("p","bh","ご相談を受け付けました"));c.appendChild(E("p","msg","3日以内に、三浦からメールでお返事します。"));return}
        ok.disabled=false;m.textContent="うまく送れませんでした。入力をご確認のうえ、もう一度お試しください。"})
      .catch(function(){ok.disabled=false;m.textContent="通信がうまくいきませんでした。もう一度お試しください。"})}}

/* ---- 見た動画は小さく畳んで、見返せる（下に置くので、今の動画の位置は動かない） ---- */
var pastN=0;
function addPast(id){if(document.querySelector('.pastv[data-id="'+id+'"]'))return;pastN++;
  var d=document.createElement("details");d.className="pastv";d.dataset.id=id;
  var s=document.createElement("summary");s.textContent=pastN+"本目の動画を、もう一度見る";d.appendChild(s);
  d.addEventListener("toggle",function(){if(d.open&&!d.querySelector("video")){var pv=document.createElement("video");pv.src=src(id);pv.controls=true;pv.playsInline=true;pv.preload="metadata";
      pv.addEventListener("play",function(){v.pause();if(!NEEDG)try{pv.volume=VOL}catch(e){}});d.appendChild(pv)}
    if(!d.open){var x=d.querySelector("video");if(x)x.pause()}});
  $("past").appendChild(d)}

/* ---- 上の帯のコースの切り替え［3分ダッシュ］［フルコース］。元のコースの場所は覚えておき、戻れば続きから ---- */
function courseBtns(box){box.textContent="";["dash","full"].forEach(function(r){var b=E("button","cs",M[r].name);b.type="button";b.dataset.r=r;
  b.onclick=function(){switchTo(r)};box.appendChild(b)})}
function beginCourse(R){S.route=R;var q1=R==="dash"?"q1":"f1",first=R==="dash"?"d1":"dash1_full";   /* フルコースの1本目は dash1_full */
  if(seen("d1")||seen("dash1_full")){S.at=q1;S.last=seen(first)?first:(seen("d1")?"d1":"dash1_full");save();ov.hidden=true;resume(true)}
  else{S.chain=[first];S.ci=0;S.then=q1;start(first,true)}bar()}
function switchTo(R){var r=route();if(R===r&&!isEntry(S.at)&&ov.dataset.q!=="again")return;try{v.pause()}catch(e){}
  track("切り替えた","コース",M[R].name);S.pos=S.pos||{};
  if(!isEntry(S.at)&&S.at!=="stop"&&R!==r)S.pos[r]={at:S.at,chain:S.chain,ci:S.ci,then:S.then,t:(cur===S.at?v.currentTime:S.t)||0,last:S.last};
  var p=S.pos[R];if(p&&R!==r){delete S.pos[R];S.route=R;S.at=p.at;S.chain=p.chain;S.ci=p.ci;S.then=p.then;S.t=p.t;S.last=p.last;save();ov.hidden=true;resume(true);bar();return}
  beginCourse(R)}

/* ---- 途中まで見た端末：［続きから見る］［最初から見る（コースを選び直す）］（動画の上に1回だけ） ---- */
function fresh(){var nm=S.named;S=load.call(null,true);S.named=nm||{};save();pastN=0;$("past").textContent="";cur=null}
function resume(auto){if(LEN[S.at]){load_(S.at);ov.hidden=true;if(auto)tryPlay();else play.hidden=false}
  else{var last=S.last||S.seen[S.seen.length-1];if(last&&LEN[last]){load_(last);v.addEventListener("loadedmetadata",function f(){v.removeEventListener("loadedmetadata",f);v.currentTime=Math.max(0,v.duration-.1)});capShow(-1)}ask(S.at);if(TAG[last]&&aft(TAG[last],S.at))tagAt(last,1e9)}bar()}
function again(){ov.textContent="";ov.className="ov full";ov.dataset.q="again";
  var h=E("p","qt","前回の続きがあります");ov.appendChild(h);
  [["続きから見る",""],["最初から見る","top"]].forEach(function(x){var b=E("button",x[1]?"sub":"",x[0]);b.type="button";   /* 12/1 さとぴー：最初から＝入口（はい／いいえ）から */
    b.onclick=x[1]?function(){track("選び直した","続き",x[0]);fresh();S.at="q0";save();load_("d1");ask("q0");bar()}:function(){track("押した","続き",x[0]);resume(true)};ov.appendChild(b)});ov.hidden=false;var w=S.last||S.at;if(LEN[w])load_(w)}

/* ---- はじめ：長さの一覧と字幕を読んでから、入口か続きを出す ---- */
var dirs=["media/"].concat(FULLON?Object.keys(M.DIR||{}).map(function(k){return M.DIR[k]}):[]);
Promise.all(dirs.map(function(d){return getJSON(d+"list.json").then(function(l){Object.keys(l).forEach(function(id){LEN[id]=l[id];DIRMAP[id]=d})}).catch(function(){})})).then(function(){
  return Promise.all(Object.keys(LEN).map(function(id){return getJSON(DIRMAP[id]+id+".json").then(function(j){CAP[id]=j}).catch(function(){})}))
}).then(function(){
  /* 最後まで見終わった端末は、コースを選ぶ入口から（11/30 さとぴー「リンクを開いたらすぐ選択肢」） */
  var DONE=S.at===M.dash.end||S.at===M.full.end||!!S.booked;
  if(DONE){fresh();track("開いた","q0","見終わったあと、もう一度")}
  S.seen.forEach(function(id){if(id!==S.at&&LEN[id])addPast(id)});
  var MID=!DONE&&S.seen.length&&!isEntry(S.at)&&S.at!=="stop";
  var FROMFULL=FULLON&&QS.get("start")==="full"&&(isEntry(S.at)||S.at==="stop"||!S.seen.length);   /* ?start=full：続きが無ければフルコースの質問1から */
  if(FROMFULL){S.at="qf";S.route="full";save();load_("dash1_full");ask("qf")}   /* 押してから①を始める（音が出る） */
  else if(isEntry(S.at)||S.at==="stop"||!(LEN[S.at]||Q[S.at])){S.at="q0";load_("d1");ask("q0")}   /* d1 を先に読み込んでおく＝押してすぐ始まる */
  else if(MID){MIDSNAP=JSON.parse(JSON.stringify(S));ask(QS.get("start")==="full"?"qf":"q0")}   /* 途中まで見た端末も入口から（続きは［はい］のあと） */
  else{var last=S.last||S.seen[S.seen.length-1];if(last&&LEN[last]){load_(last);v.addEventListener("loadedmetadata",function f(){v.removeEventListener("loadedmetadata",f);v.currentTime=Math.max(0,v.duration-.1)});capShow(-1)}ask(S.at);if(TAG[last]&&aft(TAG[last],S.at))tagAt(last,1e9)}
  if(!DONE)track("開いた",S.at,FROMFULL?"フルコースから":MID?"途中から":"はじめて");
  bar()});
window.addEventListener("resize",bar);
window.__v3={S:function(){return S},v:v};window.__load=function(id){cur=null;var same=v.getAttribute("src")===src(id);load_(id);return same?Promise.resolve():new Promise(function(r){v.addEventListener("loadedmetadata",function(){r()},{once:true})})};   /* 確かめる用 */
})();
