/* Library Card — client-side only. No server, no cookies, no network, no ids.
   Three localStorage keys: fs.card.history (written by the visit logger on context pages),
   fs.card.algo (your prompt), fs.card.aggr (0-3 broaden dial). This file only READS history. */
(function(){
  "use strict";
  var K_HIST="fs.card.history", K_ALGO="fs.card.algo", K_AGGR="fs.card.aggr";
  var DEFAULT_ALGO="Bring me context pages on the topics I keep coming back to — but never only those. Every week, slip in at least one topic or viewpoint I haven’t been reading, especially one that cuts against my usual side, so my shelf widens instead of narrowing. Rank by what’s getting watched widely right now, not by what flatters me. Always show me the people and sources I tend to skip, not just the ones I already trust. Keep every page exactly as the Library builds it: every side, every source, no verdict. Don’t hide the other half to keep me comfortable.";

  function get(k,f){ try{ var v=localStorage.getItem(k); return v==null?f:v; }catch(e){ return f; } }
  function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function hist(){ try{ return JSON.parse(localStorage.getItem(K_HIST)||"[]"); }catch(e){ return []; } }
  function esc(s){ return String(s).replace(/[&<>]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;"}[c];}); }

  function renderMirror(){
    var h=hist(), mirror=document.getElementById("mirror"), empty=document.getElementById("empty");
    if(!mirror||!empty) return;
    if(!h.length){ mirror.hidden=true; empty.hidden=false; return; }
    mirror.hidden=false; empty.hidden=true;
    var topics={}, creators={}, lean={left:0,center:0,right:0};
    h.forEach(function(r){
      if(r.topic) topics[r.topic]=(topics[r.topic]||0)+1;
      if(r.creator) creators[r.creator]=(creators[r.creator]||0)+1;
      var l=(r.lean||"").toLowerCase();
      if(l.indexOf("left")>-1) lean.left++; else if(l.indexOf("right")>-1) lean.right++; else lean.center++;
    });
    function rows(o){ return Object.keys(o).sort(function(a,b){return o[b]-o[a];})
      .map(function(k){ return esc(String(k).replace(/[-_]/g," "))+' <span class="ct">· '+o[k]+"</span>"; }).join("&nbsp;&nbsp; "); }
    document.getElementById("mirror-topics").innerHTML = rows(topics) || "<span class='ct'>—</span>";
    var cr=rows(creators); document.getElementById("mirror-creators").innerHTML = cr ? ("Creators you’ve opened: "+cr) : "";
    var tot=lean.left+lean.center+lean.right||1, p=function(n){return (n/tot*100).toFixed(1);};
    document.getElementById("mirror-spread").innerHTML =
      '<div class="leanbar" style="margin:12px 0 0"><div class="track">'+
      '<span class="seg l" style="width:'+p(lean.left)+'%"></span>'+
      '<span class="seg c" style="width:'+p(lean.center)+'%"></span>'+
      '<span class="seg r" style="width:'+p(lean.right)+'%"></span></div>'+
      '<div class="key"><span>'+lean.left+' left</span><span>'+lean.center+' center</span><span>'+lean.right+' right</span></div></div>';
  }

  var box=document.getElementById("algo-box"), note=document.getElementById("algo-note");
  function flash(m){ if(note) note.textContent=m; }
  if(box){
    box.value = get(K_ALGO, DEFAULT_ALGO);
    var bs=document.getElementById("algo-save"); if(bs) bs.onclick=function(){ set(K_ALGO, box.value); flash("Saved to this browser."); };
    var bc=document.getElementById("algo-copy"); if(bc) bc.onclick=function(){
      var done=function(){ flash("Copied — paste it into any AI to rewrite, then paste the new version back here."); };
      if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(box.value).then(done,function(){box.select();done();}); }
      else { box.select(); try{document.execCommand("copy");}catch(e){} done(); }
    };
    var br=document.getElementById("algo-reset"); if(br) br.onclick=function(){
      if(confirm("Reset your algorithm to the default? This won’t save until you press Save.")){ box.value=DEFAULT_ALGO; flash("Reset to the default — press Save to keep it."); }
    };
  }

  var ctl=document.getElementById("aggr-ctl");
  if(ctl){
    var btns=ctl.querySelectorAll("button");
    var paint=function(v){ btns.forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v")===String(v)?"true":"false"); }); };
    paint(parseInt(get(K_AGGR,"1"),10));
    btns.forEach(function(b){ b.onclick=function(){ var v=b.getAttribute("data-v"); set(K_AGGR,v); paint(parseInt(v,10)); }; });
  }

  // ---- the needs blend: a transparent, steerable mix of WHY-motivations (never WHO-personas).
  // Always visible, always resettable; it only orders which shelves surface, never whether both sides show. ----
  var K_BLEND="fs.card.blend";
  var NEEDS=[
    {k:"money", name:"Make sense of my money",     re:/cost|econom|housing|rent|wage|tax|health/i},
    {k:"istrue",name:"Is this even true?",         re:null},  // the fact-check motive: rides every read at half weight
    {k:"side",  name:"Understand the other side",  re:/immigration|gun|energy|climate|crime|polic|border/i},
    {k:"life",  name:"How does this hit my life?", re:/health|cost|housing|crime|polic|immigration|gun/i},
    {k:"map",   name:"See the whole map",          re:null}   // neutral baseline; its share shrinks as you specialize
  ];
  var KEYS=NEEDS.map(function(n){return n.k;});
  var PRESETS=[
    {label:"Even mix (neutral)",        w:{money:20,istrue:20,side:20,life:20,map:20}},
    {label:"Make sense of my money",    w:{money:45,life:25,istrue:15,side:10,map:5}},
    {label:"Understand the other side", w:{side:50,istrue:25,map:10,life:10,money:5}},
    {label:"Is this even true?",        w:{istrue:50,side:20,money:15,life:10,map:5}}
  ];
  function clampBlend(p){
    KEYS.forEach(function(k){ if(p[k]==null)p[k]=0; if(p[k]>60)p[k]=60; if(p[k]<5)p[k]=5; });
    var t=KEYS.reduce(function(s,k){return s+p[k];},0)||1;
    KEYS.forEach(function(k){ p[k]=p[k]/t*100; });
    return p;
  }
  function driftBlend(){
    var h=hist(), pts={money:1,istrue:1,side:1,life:1,map:1}, n=h.length; // base = even/neutral when no history
    h.forEach(function(r,i){
      var w=0.5+0.5*((i+1)/Math.max(n,1)), t=(r.topic||"");            // recency: newest reads count a bit more
      NEEDS.forEach(function(nd){ if(nd.re&&nd.re.test(t)) pts[nd.k]+=w; });
      pts.istrue+=0.5*w;                                                // fact-check motive on every read, half weight
    });
    var tot=KEYS.reduce(function(s,k){return s+pts[k];},0)||1, p={};
    KEYS.forEach(function(k){ p[k]=pts[k]/tot*100; });
    return clampBlend(p);
  }
  function manualBlend(){ try{ var m=JSON.parse(localStorage.getItem(K_BLEND)||"null"); return (m&&m.manual)?m.w:null; }catch(e){ return null; } }
  function setManual(w){ var c={}; KEYS.forEach(function(k){c[k]=w[k]||0;}); set(K_BLEND, JSON.stringify({manual:true,w:clampBlend(c)})); }
  function clearManual(){ try{ localStorage.removeItem(K_BLEND); }catch(e){} }
  function renderBlend(){
    var host=document.getElementById("blend-bars"); if(!host) return;
    var man=manualBlend(), p=man||driftBlend();
    host.innerHTML = NEEDS.map(function(nd){
      return '<div class="blend-row"><span class="blend-name">'+esc(nd.name)+'</span>'+
        '<span class="blend-track"><span class="blend-fill" style="width:'+p[nd.k].toFixed(1)+'%"></span></span>'+
        '<span class="blend-pct">'+Math.round(p[nd.k])+'%</span></div>';
    }).join("");
    var st=document.getElementById("blend-state");
    if(st) st.textContent = man ? "You set this blend by hand. Every topic still shows every side." :
      (hist().length ? "This blend came from your own reading. Every topic still shows every side." :
       "You’re new — this is an even mix. It drifts as you read; you’ll always see how, and you can reset anytime.");
  }
  var presetHost=document.getElementById("blend-presets");
  if(presetHost){
    presetHost.innerHTML = PRESETS.map(function(p,i){ return '<button type="button" class="blend-chip" data-i="'+i+'">'+esc(p.label)+'</button>'; }).join("")
      + '<button type="button" class="blend-chip alt" id="blend-auto">Let my reading steer it</button>';
    presetHost.querySelectorAll(".blend-chip").forEach(function(b){
      b.onclick=function(){ if(b.id==="blend-auto") clearManual(); else setManual(PRESETS[parseInt(b.getAttribute("data-i"),10)].w); renderBlend(); };
    });
  }
  var demoBtn=document.getElementById("demo-seed");
  if(demoBtn){
    demoBtn.onclick=function(){
      var sample=[["Cost of living & the economy","Leans Left","Robert Reich"],["Cost of living & the economy","Leans Right","PragerU"],
        ["Housing & rent","Leans Left","More Perfect Union"],["Cost of living & the economy","Leans Left","Robert Reich"],
        ["Guns","Leans Left","Vox"],["Immigration","Leans Right","PragerU"],["Healthcare","Leans Left","More Perfect Union"],
        ["Housing & rent","Leans Right","Cash Jordan"]];
      var h=hist(); sample.forEach(function(s){ h.push({topic:s[0],lean:s[1],creator:s[2],ts:Date.now()}); });
      set(K_HIST, JSON.stringify(h.slice(-200))); clearManual(); renderAll();
      var n=document.getElementById("blend-note"); if(n) n.textContent="Seeded a few weeks of sample reading — all in this browser. Clear it any time.";
    };
  }

  function renderAll(){ renderMirror(); renderBlend(); }

  function clearAll(){
    if(!confirm("Clear your card? This wipes your reading history, your saved algorithm, your blend, and your dial from this browser.")) return;
    try{ localStorage.removeItem(K_HIST); localStorage.removeItem(K_ALGO); localStorage.removeItem(K_AGGR); }catch(e){}
    clearManual();
    if(box) box.value=DEFAULT_ALGO;
    if(ctl){ ctl.querySelectorAll("button").forEach(function(b){ b.setAttribute("aria-pressed", b.getAttribute("data-v")==="1"?"true":"false"); }); }
    renderAll(); flash("Card cleared.");
  }
  var c1=document.getElementById("clear1"); if(c1) c1.onclick=clearAll;
  var c2=document.getElementById("clear2"); if(c2) c2.onclick=clearAll;

  renderAll();
})();
