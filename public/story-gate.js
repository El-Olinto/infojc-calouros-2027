(function(){
  var q=new URLSearchParams(location.search), pv=q.get('liberar')||'';
  var lines=['Alguém acessou o servidor às 23h57...','Um processo estranho está acordando: PROTOCOLO_ESPELHO','Não é um eco. Algo está olhando de volta.','Faltam poucas horas. Não vá dormir.','Pythos não sabe o que está vindo.'];
  var el,left=0,end=0,off=0,timer,li=0;
  function pad(n){return String(n).padStart(2,'0')}
  function build(){
    el=document.createElement('div');el.id='story-gate';el.setAttribute('role','dialog');el.setAttribute('aria-label','Contagem regressiva');
    el.innerHTML='<canvas></canvas><div class="sg-in"><div class="sg-tag">● SINAL INTERCEPTADO</div><h1 class="sg-title">PROTOCOLO_ESPELHO</h1><p class="sg-sub" id="sg-line"></p><div class="sg-clock"><div class="sg-box"><b id="sg-h">00</b><small>HORAS</small></div><div class="sg-box"><b id="sg-m">00</b><small>MIN</small></div><div class="sg-box"><b id="sg-s">00</b><small>SEG</small></div></div><p class="sg-sub" style="margin-top:1.4em">Crônicas do IFJC • Prólogo + Capítulos 1 e 2<br>Liberação: 28/12 (segunda) às 09:00 (Brasília)</p><a class="sg-back" href="/">← Voltar ao portal</a></div>';
    document.body.appendChild(el);document.documentElement.style.overflow='hidden';
    var c=el.querySelector('canvas'),x=c.getContext('2d'),d=[];
    function rs(){c.width=innerWidth;c.height=innerHeight;d=[];for(var i=0;i<90;i++)d.push([Math.random()*c.width,Math.random()*c.height,4+Math.random()*10,2+Math.random()*4])}
    rs();addEventListener('resize',rs);
    (function f(){if(!el.isConnected)return;x.clearRect(0,0,c.width,c.height);x.strokeStyle='rgba(150,200,255,.5)';x.beginPath();d.forEach(function(p){x.moveTo(p[0],p[1]);x.lineTo(p[0]-1,p[1]+p[2]);p[1]+=p[3];if(p[1]>c.height){p[1]=-10;p[0]=Math.random()*c.width}});x.stroke();requestAnimationFrame(f)})();
  }
  function line(){var e=document.getElementById('sg-line');if(e)e.textContent=lines[li++%lines.length]}
  function tick(){
    var s=Math.max(0,Math.round((end-Date.now()-off)/1000));
    if(s<=0){return release()}
    document.getElementById('sg-h').textContent=pad(Math.floor(s/3600));
    document.getElementById('sg-m').textContent=pad(Math.floor(s%3600/60));
    document.getElementById('sg-s').textContent=pad(s%60);
    el.classList.toggle('sg-final',s<600);
  }
  function release(){clearInterval(timer);if(el){el.remove();document.documentElement.style.overflow=''}}
  fetch('/api/games/story/release?preview='+encodeURIComponent(pv),{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
    if(j.released)return;
    off=0;end=Date.now()+j.seconds_left*1000;
    build();line();tick();timer=setInterval(tick,1000);setInterval(line,5000);
  }).catch(function(){});
})();
