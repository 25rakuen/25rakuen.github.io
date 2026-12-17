(function(){
  // timeline filters
  var btns = document.querySelectorAll('.legend .filter');
  var items = document.querySelectorAll('#tl > li[data-k]');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      var on = {};
      btns.forEach(function(x){ on[x.dataset.k] = x.getAttribute('aria-pressed') === 'true'; });
      items.forEach(function(li){ li.classList.toggle('hide', !on[li.dataset.k]); });
    });
  });

  // relation extra toggle
  var eb = document.getElementById('extraBtn'), rw = document.getElementById('relWrap');
  if (eb && rw) eb.addEventListener('click', function(){
    var p = eb.getAttribute('aria-pressed') === 'true';
    eb.setAttribute('aria-pressed', p ? 'false' : 'true');
    rw.classList.toggle('noextra', p);
  });

  // nav highlight + to-top
  var links = document.querySelectorAll('.nav a.l');
  var secs = Array.prototype.map.call(links, function(a){ return document.querySelector(a.getAttribute('href')); });
  var tt = document.getElementById('totop');
  function onScroll(){
    var y = window.scrollY + 90, cur = -1;
    secs.forEach(function(s, i){ if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function(a, i){ a.classList.toggle('on', i === cur); });
    tt.classList.toggle('show', window.scrollY > 600);
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
})();

// 公開資料の絞り込み
(function(){
  var btns = document.querySelectorAll('.doc-filter .filter');
  var items = document.querySelectorAll('.docs li[data-t]');
  btns.forEach(function(b){
    b.addEventListener('click', function(){
      btns.forEach(function(x){ x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      var t = b.dataset.t;
      items.forEach(function(li){ li.classList.toggle('hide', t !== 'all' && li.dataset.t !== t); });
      var l = document.querySelector('.docs'); if (l && l._fold) l._fold();
    });
  });
})();

/* R-18G related information: hidden by default, remembered per browser */
(function(){
  var btn = document.getElementById('sensBtn'); if (!btn) return;
  var cnt = document.getElementById('sensCount'), n = document.querySelectorAll('.sens').length;
  if (cnt) cnt.textContent = n ? cnt.dataset.count.replace('N', n) : cnt.dataset.none;
  var root = document.documentElement;
  function set(on){
    root.classList.toggle('show-sens', on);
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.textContent = on ? btn.dataset.on : btn.dataset.off;
  }
  var saved = false; try { saved = localStorage.getItem('25rakuen-sens') === '1'; } catch(e) {}
  set(saved);
  btn.addEventListener('click', function(){
    var on = !root.classList.contains('show-sens'); set(on);
    try { localStorage.setItem('25rakuen-sens', on ? '1' : '0'); } catch(e) {}
  });
})();

/* 長い一覧を折りたたむ。data-fold="件数" の付いた一覧は、最初の件数だけ見せて「すべて表示」で開く。
   (絞り込みで隠れたもの・R-18G で隠れたものは数えない) */
(function(){
  var root=document.documentElement, ui=document.getElementById('foldText');
  var more=ui?ui.dataset.more:'すべて表示(あと N 件)', less=ui?ui.dataset.less:'閉じる';
  var lists=[];
  document.querySelectorAll('[data-fold]').forEach(function(list){
    var n=+list.dataset.fold, items=Array.prototype.slice.call(list.children);
    var btn=document.createElement('button'); btn.type='button'; btn.className='fold-btn'; var open=false;
    function apply(){
      var shown=0, folded=0;
      items.forEach(function(li){
        var gone=li.classList.contains('hide')||(li.classList.contains('sens')&&!root.classList.contains('show-sens'));
        if(gone){ li.classList.remove('folded'); return; }
        shown++; var f=!open&&shown>n; li.classList.toggle('folded',f); if(f) folded++;
      });
      btn.hidden=!open&&!folded; btn.textContent=open?less:more.replace('N',folded); btn.setAttribute('aria-expanded',open?'true':'false');
    }
    btn.addEventListener('click',function(){ open=!open; apply(); if(!open) list.scrollIntoView({block:'nearest'}); });
    list.parentNode.insertBefore(btn,list.nextSibling);
    list._fold=apply; list._foldOpen=function(){ open=true; apply(); };
    lists.push(list); apply();
  });
  var sb=document.getElementById('sensBtn'); if(sb) sb.addEventListener('click',function(){ setTimeout(function(){ lists.forEach(function(l){ l._fold(); }); },0); });
})();
