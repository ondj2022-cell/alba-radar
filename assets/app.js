(function(){
"use strict";
var cfg=window.ALBA_RADAR_CONFIG||{};
var state={items:[],cat:"전체",q:"",sort:"recommend",favOnly:false,soonOnly:false};
function shareText(title,text,url){var st=document.getElementById("shareStatus");function done(m){if(st)st.textContent=m}if(navigator.share){navigator.share({title:title,text:text,url:url}).then(function(){done("공유했어요")}).catch(function(){})}else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text+" "+url).then(function(){done("링크가 복사됐어요")}).catch(function(){done("복사에 실패했어요. 주소창 링크를 복사해 주세요")})}else{done("주소창 링크를 복사해 주세요")}}
var favKey=cfg.BOOKMARK_STORAGE_KEY||"albaRadar.bookmarks.v1";
function favs(){try{return JSON.parse(localStorage.getItem(favKey)||"[]")}catch(e){return[]}}
function setFavs(v){try{localStorage.setItem(favKey,JSON.stringify(v))}catch(e){}}
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function dday(d){if(!d)return{text:"상시",cls:"ok",days:9999};var today=new Date();today.setHours(0,0,0,0);var end=new Date(d+"T00:00:00");var diff=Math.round((end-today)/86400000);if(diff<0)return{text:"마감 지남",cls:"",days:diff};if(diff===0)return{text:"오늘 마감",cls:"",days:0};return{text:"D-"+diff,cls:diff<=3?"":"ok",days:diff}}
function liveItems(){return state.items.filter(function(x){return dday(x.deadline).days>=0})}
function renderStats(){var el=document.getElementById("heroStats");if(!el)return;var live=liveItems();var soon=live.filter(function(x){return dday(x.deadline).days<=7}).length;var todayN=live.filter(function(x){return dday(x.deadline).days===0}).length;el.innerHTML=[["확인한 항목 (마감 지난 것 제외)",live.length+"건"],["오늘 마감",todayN+"건"],["7일 내 마감",soon+"건"],["2027 최저시급","10,700원"]].map(function(x){return '<div class="stat"><b>'+esc(x[1])+'</b><span>'+esc(x[0])+'</span></div>'}).join("");
 var strip=document.getElementById("todayStrip");if(strip){var urgent=live.filter(function(x){return dday(x.deadline).days<=7}).sort(function(a,b){return dday(a.deadline).days-dday(b.deadline).days});strip.innerHTML='<p class="today-strip-title">⏰ 오늘 마감 <b>'+todayN+'건</b> · 7일 내 마감 <b>'+soon+'건</b> · 오늘(확인일 2027-01-01) 확인한 항목 <b>'+live.length+'건</b></p>'+(urgent.length?'<p class="today-strip-picks">마감 임박: '+urgent.slice(0,3).map(function(x){return esc(x.title)+" ("+esc(dday(x.deadline).text)+")"}).join(" · ")+'</p>':"")+'<p class="today-strip-actions"><button type="button" class="chip-btn" id="soonToggle" aria-pressed="'+state.soonOnly+'">마감 임박(7일)만 보기</button></p>';var tg=document.getElementById("soonToggle");if(tg)tg.addEventListener("click",function(){state.soonOnly=!state.soonOnly;renderStats();render();var g=document.getElementById("jobs");if(g)g.scrollIntoView({behavior:"smooth"})})}}
function filtered(){var f=favs();var list=state.items.filter(function(x){return dday(x.deadline).days>=0}).filter(function(x){return state.cat==="전체"||x.cat===state.cat}).filter(function(x){return !state.favOnly||f.indexOf(x.id)>=0}).filter(function(x){return !state.soonOnly||dday(x.deadline).days<=7}).filter(function(x){if(!state.q)return true;var hay=(x.title+" "+x.org+" "+x.region+" "+x.cat+" "+x.desc+" "+x.pay+" "+x.qual+" "+x.period).toLowerCase();return state.q.toLowerCase().split(/\s+/).every(function(t){return hay.indexOf(t)>=0})});
 if(state.sort==="deadline")list.sort(function(a,b){return dday(a.deadline).days-dday(b.deadline).days});
 else if(state.sort==="payDesc")list.sort(function(a,b){return (b.payValue||-1)-(a.payValue||-1)});
 else if(state.sort==="name")list.sort(function(a,b){return a.title.localeCompare(b.title,"ko")});
 else list.sort(function(a,b){return dday(a.deadline).days-dday(b.deadline).days});
 return list}

/* 쿠팡 파트너스 인피드 광고 카드 (cp-partners-2027-01-01): 공고 12개마다 1개, 최대 3개 */
var CP_ITEMS=[
 {emoji:"👟",title:"안전화",desc:"물류·현장 알바를 시작하기 전, 공고에서 지급하는지 먼저 확인하고 필요한 경우에만 준비하세요.",q:"안전화"},
 {emoji:"🔋",title:"보조배터리",desc:"배달·외근·앱테크처럼 휴대폰을 오래 쓰는 일이라면 배터리 걱정을 줄여줍니다.",q:"보조배터리"},
 {emoji:"🩹",title:"손목보호대",desc:"포장·물류처럼 손목을 반복해서 쓰는 근무에 챙겨두면 편합니다.",q:"손목보호대"}
];
function cpUrl(q){return "https://www.coupang.com/np/search?q="+encodeURIComponent(q)+"&lptag="+encodeURIComponent(cfg.COUPANG_PARTNERS_TAG||"AF9746612")}
function cpInfeed(idx){
 if(cfg.COUPANG_PARTNERS_ENABLED===false)return "";
 var it=CP_ITEMS[idx%CP_ITEMS.length];
 return '<article class="card cp-infeed" aria-label="광고 · '+esc(it.title)+' 추천">'+
 '<div class="card-top"><span class="cp-badge">광고</span><span class="cp-label">쿠팡 파트너스 추천</span></div>'+
 '<div class="cp-infeed-emoji" aria-hidden="true">'+it.emoji+'</div>'+
 '<h3>'+esc(it.title)+'</h3><p class="desc">'+esc(it.desc)+'</p>'+
 '<div class="card-actions"><a class="btn btn-primary" href="'+esc(cpUrl(it.q))+'" target="_blank" rel="noopener sponsored">쿠팡에서 보기 ↗</a></div>'+
 '<p class="cp-disclosure partners-disclosure">'+esc(cfg.COUPANG_DISCLOSURE_TEXT||"이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.")+'</p></article>';
}
function render(){var grid=document.getElementById("jobGrid");if(!grid)return;var list=filtered();var f=favs();
 document.getElementById("resultsCount").textContent=list.length+"건 표시 중 · 확인일 2027-01-01 · 마감 지난 항목은 자동 제외";
 document.getElementById("emptyState").hidden=list.length>0;grid.hidden=list.length===0;
 grid.innerHTML=list.map(function(x,i){var d=dday(x.deadline);var on=f.indexOf(x.id)>=0;
 return '<article class="card"><div class="card-top"><span class="badge">'+esc(x.cat)+'</span><span class="dday '+d.cls+'">'+esc(d.text)+'</span></div>'+
 '<h3>'+esc(x.title)+'</h3><div class="org">'+esc(x.org)+' · '+esc(x.region)+'</div><div class="pay">'+esc(x.pay)+'</div>'+
 '<div class="meta"><b>기간</b> '+esc(x.period)+'<br><b>마감</b> '+esc(x.deadlineLabel)+'<br><b>자격</b> '+esc(x.qual)+'</div>'+
 '<p class="desc">'+esc(x.desc)+'</p><div class="source">출처: '+esc(x.sourceName)+' · 확인일 2027-01-01</div>'+
 '<div class="card-actions"><a class="btn btn-primary" href="'+esc(x.source)+'" target="_blank" rel="noopener noreferrer">공고·출처 보기</a>'+
 '<button type="button" class="btn fav-btn" data-id="'+esc(x.id)+'" aria-pressed="'+on+'">'+(on?"♥ 찜함":"♡ 찜하기")+'</button><button type="button" class="btn share-btn" data-share="'+esc(x.id)+'">공유·복사</button></div></article>'+(((i+1)%12===0&&i<36&&i!==list.length-1)?cpInfeed((i+1)/12-1):"")}).join("");
 Array.prototype.forEach.call(grid.querySelectorAll(".fav-btn"),function(btn){btn.addEventListener("click",function(){var id=btn.getAttribute("data-id");var cur=favs();var i=cur.indexOf(id);if(i>=0)cur.splice(i,1);else cur.push(id);setFavs(cur);render()})});
 Array.prototype.forEach.call(grid.querySelectorAll(".share-btn"),function(btn){btn.addEventListener("click",function(){var x=state.items.filter(function(y){return y.id===btn.getAttribute("data-share")})[0];if(x)shareText(x.title,x.title+" · "+x.pay+" · 마감 "+x.deadlineLabel+" — 알바레이더",x.source)})});
}
function initChips(){var cats=["전체"];state.items.forEach(function(x){if(cats.indexOf(x.cat)<0)cats.push(x.cat)});if(cats.length===1)cats=["전체","단기알바","재택·플랫폼","앱테크·설문"];var el=document.getElementById("categoryChips");if(!el)return;
 el.innerHTML=cats.map(function(c){return '<button type="button" class="chip" data-cat="'+esc(c)+'" aria-pressed="'+(c==="전체")+'">'+esc(c)+'</button>'}).join("")+'<button type="button" class="chip" id="favChip" aria-pressed="false">♥ 찜한 항목</button>';
 Array.prototype.forEach.call(el.querySelectorAll("[data-cat]"),function(b){b.addEventListener("click",function(){state.cat=b.getAttribute("data-cat");Array.prototype.forEach.call(el.querySelectorAll("[data-cat]"),function(x){x.setAttribute("aria-pressed",x===b)});render()})});
 document.getElementById("favChip").addEventListener("click",function(){state.favOnly=!state.favOnly;this.setAttribute("aria-pressed",state.favOnly);render()});
}
function initTheme(){var btn=document.getElementById("themeToggle");if(!btn)return;function sync(){var dark=document.documentElement.getAttribute("data-theme")==="dark";btn.textContent=dark?"☀":"🌙";btn.setAttribute("aria-pressed",dark)}sync();btn.addEventListener("click",function(){var next=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",next);try{localStorage.setItem(cfg.THEME_STORAGE_KEY||"albaRadar.theme",next)}catch(e){}sync()})}
document.addEventListener("DOMContentLoaded",function(){initTheme();initChips();
 var q=document.getElementById("searchInput");if(q)q.addEventListener("input",function(){state.q=q.value.trim();render()});
 var s=document.getElementById("sortSelect");if(s)s.addEventListener("change",function(){state.sort=s.value;render()});
 var reset=document.getElementById("emptyReset");if(reset)reset.addEventListener("click",function(){state={items:state.items,cat:"전체",q:"",sort:"recommend",favOnly:false,soonOnly:false};if(q)q.value="";if(s)s.value="recommend";initChips();renderStats();render()});
 var ssb=document.getElementById("siteShareBtn");if(ssb)ssb.addEventListener("click",function(){shareText(document.title,"마감 임박 단기 알바·재택 부업·앱테크 — 알바레이더",location.href)});
 var y=document.getElementById("year");if(y)y.textContent=new Date().getFullYear();
 if(document.getElementById("jobGrid")){fetch(cfg.DATA_PATH||"data/jobs.json").then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(data){state.items=data.items||[];initChips();renderStats();render()}).catch(function(){document.getElementById("resultsCount").textContent="데이터를 불러오지 못했습니다. 새로고침해 주세요."})}
});
})();

/* 광고 슬롯: 설정값이 비어 있으면 박스 자체를 제거하고, 채워졌을 때만 실제 광고를 마운트합니다. */
(function () {
  var cfg = window.ALBA_RADAR_CONFIG || {};
  var slots = cfg.ADSENSE_SLOTS || {};
  var els = document.querySelectorAll('.ad-slot[data-ad-slot]');
  Array.prototype.forEach.call(els, function (el) {
    var slot = slots[el.getAttribute('data-ad-slot')];
    if (!cfg.ADSENSE_CLIENT_ID || !slot) { el.remove(); return; }
    if (!window.__radarAdsenseLoaded) {
      window.__radarAdsenseLoaded = true;
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(cfg.ADSENSE_CLIENT_ID);
      s.crossOrigin = 'anonymous';
      document.head.appendChild(s);
    }
    var ins = document.createElement('ins');
    ins.className = 'adsbygoogle';
    ins.style.display = 'block';
    ins.setAttribute('data-ad-client', cfg.ADSENSE_CLIENT_ID);
    ins.setAttribute('data-ad-slot', slot);
    ins.setAttribute('data-ad-format', 'auto');
    ins.setAttribute('data-full-width-responsive', 'true');
    el.textContent = '';
    el.appendChild(ins);
    el.hidden = false;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { /* noop */ }
  });
})();
