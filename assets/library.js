/* ============================================================================
   DATA — the real Sections -> Topics -> Videos tree. Each video carries its
   lean ('left'|'right'), creator, a one-sentence neutral glance, an id (page),
   and order indices for 'newest' / 'relevant' sorting.
   lean is NEVER rendered as color; only as position (left page / right page) +
   the existing .lean label component.
   ========================================================================== */
const DATA = [
  {
    section:"Money & the economy",
    topics:[
      {
        id:"minwage", name:"Cost of living & the economy", cover:"c-linen",
        videos:[
          {id:"left-minwage-reich", lean:"left", title:"A $15 minimum wage: more pay, or fewer jobs?",
           creator:"Robert Reich",
           glance:"Argues a $15 federal minimum wage would mostly lift workers' pay; we traced the studies economists cite on each side.",
           newest:6, relevant:9},
          {id:"right-taxcuts-01", lean:"right", title:"The 2017 tax cuts: growth, or lost revenue?",
           creator:"PragerU",
           glance:"Argues the 2017 tax cuts grew the economy and raised pay; we lined up the revenue-and-distribution case against it.",
           newest:5, relevant:8}
        ]
      },
      {
        id:"housing", name:"Housing & rent", cover:"c-slate",
        videos:[
          {id:"left-rentcontrol-01", lean:"left", title:"Does rent control protect renters, or shrink housing?",
           creator:"More Perfect Union",
           glance:"Argues rent control protects tenants as rents spike; we traced the supply-side counter-evidence beside it.",
           newest:4, relevant:7},
          {id:"right-rentfreeze-cashjordan", lean:"right", title:"NYC's rent freeze: relief, or fewer homes later?",
           creator:"Cash Jordan",
           glance:"Argues NYC's rent freeze backfires by shrinking and degrading the housing stock; we set the tenant-relief case opposite it.",
           newest:7, relevant:6}
        ]
      }
    ]
  },
  {
    section:"Society & law",
    topics:[
      {
        id:"guns", name:"Guns", cover:"c-board",
        videos:[
          {id:"left-gunlaws-01", lean:"left", title:"After a mass shooting, what happens to gun laws?",
           creator:"Vox",
           glance:"Argues gun laws often loosen, not tighten, after a mass shooting; we traced the federal and academic data it leans on.",
           newest:3, relevant:5}
        ]
      },
      {
        id:"immigration", name:"Immigration", cover:"c-putty",
        videos:[
          {id:"right-immigration-01", lean:"right", title:"Border numbers: what do they actually measure?",
           creator:"PragerU",
           glance:"Argues about 10 million crossed the southern border in 2021-2024; we traced what each published number actually counts.",
           newest:2, relevant:4}
        ]
      },
      {
        id:"crime", name:"Crime & policing", cover:"c-slate", soon:true, videos:[]
      }
    ]
  },
  {
    section:"Health & the planet",
    topics:[
      {
        id:"energy", name:"Energy & climate", cover:"c-teal",
        videos:[
          {id:"right-nuclear-prageru", lean:"right", title:"How safe and clean is nuclear power?",
           creator:"PragerU · Michael Shellenberger",
           glance:"Argues nuclear is very safe and low-carbon; we set its real cost-and-build-time problem beside the safety case.",
           newest:1, relevant:3}
        ]
      },
      {
        id:"healthcare", name:"Healthcare", cover:"c-linen", soon:true, videos:[]
      }
    ]
  }
];

/* ---------- helpers ---------- */
const $ = (s,r)=> (r||document).querySelector(s);
const reduceMotion = ()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* the neutral lean indicator — position + label only, NEVER a partisan fill.
   left -> first dot 'on'; right -> third dot 'on'. Matches flashlight.css .lean */
function leanHTML(lean){
  if(!lean){
    return '<span class="lean p-lean" title="other side"><span class="axis" aria-hidden="true">'+
      '<span class="dot"></span><span class="dot c"></span><span class="dot r"></span></span>'+
      '<span class="lbl" style="color:var(--mut)">Other side</span></span>';
  }
  const onL = lean==='left' ? ' on' : '';
  const onR = lean==='right' ? ' on' : '';
  const lbl = lean==='left' ? 'Leans Left' : 'Leans Right';
  return '<span class="lean p-lean" title="lean: '+lean+'"><span class="axis" aria-hidden="true">'+
    '<span class="dot'+onL+'"></span><span class="dot c"></span><span class="dot r'+onR+'"></span></span>'+
    '<span class="lbl">'+lbl+'</span></span>';
}

/* ---------- build the shelves ---------- */
function renderShelves(){
  const host = $('#shelves');
  DATA.forEach(function(sec){
    const row = document.createElement('section');
    row.className = 'shelf-row';
    const n = sec.topics.length;
    const soonCount = sec.topics.filter(function(t){return t.soon;}).length;
    let countLabel = n + ' topic' + (n!==1?'s':'');
    if(soonCount) countLabel += ' · ' + soonCount + ' coming soon';
    row.innerHTML =
      '<div class="shelf-head"><span class="s-name">'+esc(sec.section)+'</span>'+
      '<span class="s-count">'+countLabel+'</span></div>'+
      '<div class="plank" role="list"></div>';
    const plank = $('.plank', row);
    sec.topics.forEach(function(t){
      const vids = t.videos.length;
      if(t.soon){
        const b = document.createElement('div');
        b.className = 'book soon ' + t.cover;
        b.setAttribute('role','listitem');
        b.setAttribute('tabindex','0');
        b.setAttribute('aria-label', t.name + ' — coming soon');
        b.innerHTML = '<span class="spine"><span class="b-kicker">Topic</span>'+
          '<span class="b-name">'+esc(t.name)+'</span>'+
          '<span class="b-count">Coming soon</span></span>';
        plank.appendChild(b);
        return;
      }
      const a = document.createElement('a');
      a.className = 'book ' + t.cover;
      a.href = '#' + t.id;
      a.setAttribute('role','listitem');
      a.dataset.topic = t.id;
      a.setAttribute('aria-label', t.name + ' — ' + vids + ' video' + (vids!==1?'s':'') + '. Opens a two-page spread.');
      a.innerHTML = '<span class="spine"><span class="b-kicker">Topic</span>'+
        '<span class="b-name">'+esc(t.name)+'</span>'+
        '<span class="b-count">'+vids+' video'+(vids!==1?'s':'')+'</span></span>';
      a.addEventListener('click', function(e){ e.preventDefault(); openTopic(t, a); });
      plank.appendChild(a);
    });
    host.appendChild(row);
  });
}

/* ============================================================================
   THE OPEN BOOK — build pairs, render a spread, flip, sort, keyboard.
   FIREWALL: left page = left-leaning, right page = right-leaning, ONLY because
   the two .page elements share one rule (mirror-equal shadow). pageInner() is
   the SAME builder for both sides; a lone video faces an identical 'sourcing'
   page in identical chrome. Sort never animates as a page-turn.
   ========================================================================== */
let cur = { topic:null, pairs:[], i:0, sort:'side', origin:null, scrollY:0 };

/* buildPairs: 'side' zips left-leaning -> left page, right-leaning -> right page.
   'newest'/'relevant' sort the flat list then chunk into pairs of two, still
   labeled by side, still equal weight. A leftover/odd faces a sourcing page. */
function buildPairs(videos, sort){
  if(sort==='side'){
    const L = videos.filter(function(v){return v.lean==='left';});
    const R = videos.filter(function(v){return v.lean==='right';});
    const rows = Math.max(L.length, R.length, 1);
    const pairs=[];
    for(let k=0;k<rows;k++) pairs.push({left:L[k]||null, right:R[k]||null});
    return pairs;
  }
  const key = sort==='newest' ? 'newest' : 'relevant';
  const flat = videos.slice().sort(function(a,b){return b[key]-a[key];});
  if(!flat.length) return [{left:null,right:null}];
  const pairs=[];
  for(let k=0;k<flat.length;k+=2){
    const a=flat[k], b=flat[k+1]||null;
    let left=a, right=b;
    if(b){ if(a.lean==='right' && b.lean==='left'){ left=b; right=a; } }
    else { if(a.lean==='right'){ left=null; right=a; } else { left=a; right=null; } }
    pairs.push({left:left, right:right});
  }
  return pairs;
}

/* the SAME builder for both pages — symmetry lives in one function, checkable */
function pageInner(side, vid){
  if(!vid){
    return '<div class="page '+side+' sourcing">'+
      leanHTML(null)+
      '<h3 tabindex="-1">Sourcing the other side</h3>'+
      '<p class="creator">Not yet on the shelf</p>'+
      '<p class="glance">We’re still finding a strong take from the other direction for this topic. When we do, it sits here — same size, same weight.</p>'+
      '<span class="readfull" aria-hidden="true">&nbsp;</span></div>';
  }
  return '<div class="page '+side+'">'+
    leanHTML(vid.lean)+
    '<h3 tabindex="-1">'+esc(vid.title)+'</h3>'+
    '<p class="creator">'+esc(vid.creator)+'</p>'+
    '<p class="glance">'+esc(vid.glance)+'</p>'+
    '<a class="readfull" href="videos/'+vid.id+'.html">Read the full page →</a></div>';
}

function renderPair(n, focusHeading){
  const p = cur.pairs[n];
  $('#pageLeft').outerHTML = pageInner('left', p.left);
  $('#pageRight').outerHTML = pageInner('right', p.right);
  const pages = document.querySelectorAll('#spread > .page');
  if(pages[0]) pages[0].id = 'pageLeft';
  if(pages[1]) pages[1].id = 'pageRight';

  const total = cur.pairs.length;
  const single = total<=1;
  $('#spreadCount').textContent = single ? 'One spread' : ('Spread '+(n+1)+' of '+total);
  $('#flipPrev').disabled = n===0;
  $('#flipNext').disabled = n>=total-1;
  $('#flipPrev').style.visibility = single?'hidden':'visible';
  $('#flipNext').style.visibility = single?'hidden':'visible';
  $('#spreadCount').style.visibility = single?'hidden':'visible';

  const lt = p.left ? p.left.title : 'sourcing the other side';
  const rt = p.right ? p.right.title : 'sourcing the other side';
  $('#liveRegion').textContent = 'Spread '+(n+1)+' of '+total+' — '+lt+' facing '+rt;
  if(focusHeading){
    const h = $('#pageLeft h3') || $('#pageRight h3');
    if(h) h.focus();
  }
}

function flip(dir){
  const next = cur.i + dir;
  if(next<0 || next>=cur.pairs.length) return;
  if(reduceMotion()){ cur.i=next; return renderPair(cur.i, true); }

  const spread = $('#spread');
  const from = cur.pairs[cur.i], to = cur.pairs[next];
  const leaf = document.createElement('div');
  leaf.className='leaf';
  const frontVid = dir>0 ? from.right : from.left;
  const backVid  = dir>0 ? to.left   : to.right;
  const frontSide = dir>0 ? 'right' : 'left';
  const backSide  = dir>0 ? 'left'  : 'right';
  leaf.innerHTML =
    '<div class="face front">'+pageInner(frontSide, frontVid)+'</div>'+
    '<div class="face back">'+pageInner(backSide, backVid)+'</div>';
  spread.appendChild(leaf);
  if(dir<0) leaf.classList.add('is-turned');
  requestAnimationFrame(function(){
    leaf.classList.add('is-turning');
    if(dir>0) leaf.classList.add('is-turned');
    else leaf.classList.remove('is-turned');
  });
  let finished=false;
  const done = function(){
    if(finished) return; finished=true;
    if(leaf.parentNode) leaf.remove();
    cur.i=next; renderPair(cur.i, true);
  };
  leaf.addEventListener('transitionend', done, {once:true});
  setTimeout(done, 640); // safety net
}

function setSort(s){
  cur.sort = s;
  cur.pairs = buildPairs(cur.topic.videos, s);
  cur.i = 0;
  document.querySelectorAll('.spread-sort button').forEach(function(b){
    b.setAttribute('aria-checked', String(b.dataset.sort===s));
  });
  renderPair(0, false); // a sort is NOT a page-turn — no flip, no animation
}

function openTopic(topic, origin){
  cur = { topic:topic, pairs:buildPairs(topic.videos,'side'), i:0, sort:'side',
          origin:origin, scrollY:window.scrollY };
  $('#spreadTitle').textContent = topic.name;
  document.querySelectorAll('.spread-sort button').forEach(function(b){
    b.setAttribute('aria-checked', String(b.dataset.sort==='side'));
  });
  const ov = $('#bookOpen');
  ov.classList.add('open');
  document.body.style.overflow='hidden';
  renderPair(0, false);
  $('#bookClose').focus();
  if(location.hash !== '#'+topic.id) history.replaceState(null,'','#'+topic.id);
}

function closeBook(){
  const ov = $('#bookOpen');
  ov.classList.remove('open');
  document.body.style.overflow='';
  window.scrollTo(0, cur.scrollY);
  history.replaceState(null,'',location.pathname+location.search);
  if(cur.origin) cur.origin.focus();
}

/* ---------- wiring ---------- */
$('#bookClose').addEventListener('click', closeBook);
$('#flipNext').addEventListener('click', function(){ flip(+1); });
$('#flipPrev').addEventListener('click', function(){ flip(-1); });
$('#bookOpen').addEventListener('click', function(e){ if(e.target.id==='bookOpen') closeBook(); });
document.querySelectorAll('.spread-sort button').forEach(function(b){
  b.addEventListener('click', function(){ setSort(b.dataset.sort); });
});

$('#bookOpen').addEventListener('keydown', function(e){
  if(!$('#bookOpen').classList.contains('open')) return;
  switch(e.key){
    case 'Escape': e.preventDefault(); closeBook(); break;
    case 'ArrowRight': case 'PageDown': e.preventDefault(); flip(+1); break;
    case 'ArrowLeft':  case 'PageUp':   e.preventDefault(); flip(-1); break;
    case 'Home': e.preventDefault(); cur.i=0; renderPair(0,true); break;
    case 'End':  e.preventDefault(); cur.i=cur.pairs.length-1; renderPair(cur.i,true); break;
    case 'Tab': trapFocus(e); break;
  }
});

/* focus trap inside the dialog */
function trapFocus(e){
  const ov = $('#bookOpen');
  const nodes = ov.querySelectorAll('button, a[href]');
  const list = Array.prototype.filter.call(nodes, function(el){
    return !el.disabled && el.offsetParent!==null && el.style.visibility!=='hidden';
  });
  if(!list.length) return;
  const first=list[0], last=list[list.length-1];
  if(e.shiftKey && document.activeElement===first){ e.preventDefault(); last.focus(); }
  else if(!e.shiftKey && document.activeElement===last){ e.preventDefault(); first.focus(); }
}

renderShelves();

/* deep-link: open a topic if the URL carries #<id> */
if(location.hash){
  const id = location.hash.slice(1);
  DATA.forEach(function(sec){ sec.topics.forEach(function(t){
    if(t.id===id && !t.soon){
      const a=document.querySelector('[data-topic="'+id+'"]');
      if(a) openTopic(t,a);
    }
  }); });
}
