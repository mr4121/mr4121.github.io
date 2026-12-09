/* Shared helpers: screen switching, the notes panel, toasts and sheets. */
(function(){
  var steps = [], cur = null, seen = {};
  function $(s, r){ return (r || document).querySelector(s); }
  function $$(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  function render(){
    var list = $('#steps'); list.innerHTML = '';
    steps.forEach(function(s){
      var li = document.createElement('li');
      if(s.id === cur) li.className = 'on'; else if(seen[s.id]) li.className = 'done';
      var b = document.createElement('button'); b.type = 'button'; b.textContent = s.title;
      b.addEventListener('click', function(){ P.go(s.id); document.body.classList.remove('show-notes'); });
      li.appendChild(b); list.appendChild(li);
    });
    var s = steps.filter(function(x){ return x.id === cur; })[0];
    if(s){
      $('#note-h').textContent = s.kicker || 'Why it works this way';
      $('#note-p').textContent = s.note;
      var st = $('#note-stat');
      if(s.stat){ st.hidden = false; st.innerHTML = ''; st.appendChild(document.createTextNode(s.stat[0])); var sm = document.createElement('small'); sm.textContent = s.stat[1]; st.appendChild(sm); }
      else st.hidden = true;
    }
  }

  window.P = {
    $: $, $$: $$,
    init: function(list, first){
      steps = list;
      $('#restart').addEventListener('click', function(){ location.reload(); });
      var nb = $('.nb'); if(nb) nb.addEventListener('click', function(){ document.body.classList.toggle('show-notes'); });
      P.go(first || list[0].id);
    },
    go: function(id){
      // a step can reuse another step's screen with { screen: 'otherId' }
      var st = steps.filter(function(x){ return x.id === id; })[0];
      var scr = (st && st.screen) || id;
      if(!$('#s-' + scr)) return;
      $$('.scr').forEach(function(x){ x.classList.toggle('on', x.id === 's-' + scr); });
      cur = id; seen[id] = true; render();
      var sc = $('#s-' + scr + ' .scroll'); if(sc) sc.scrollTop = 0;
      if(P.onGo) P.onGo(id);
    },
    toast: function(msg){
      var t = $('.toast'); t.textContent = msg; t.classList.add('on');
      clearTimeout(t._h); t._h = setTimeout(function(){ t.classList.remove('on'); }, 1800);
    },
    sheet: function(id, open){
      $('#' + id).classList.toggle('on', open);
      $('.sheet-bg').classList.toggle('on', open);
      $('.sheet-bg').onclick = open ? function(){ P.sheet(id, false); } : null;
    },
    setNote: function(h, p, stat){
      P.$('#note-h').textContent = h; P.$('#note-p').textContent = p;
      var st = P.$('#note-stat');
      if(stat){ st.hidden = false; st.innerHTML = ''; st.appendChild(document.createTextNode(stat[0])); var sm = document.createElement('small'); sm.textContent = stat[1]; st.appendChild(sm); } else st.hidden = true;
    },
    wait: function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  };
})();
