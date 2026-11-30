/* Robotbit Control 6.1: four independent analogs sharing existing BLE UART firmware. */
(() => {
  'use strict';
  const bridge=window.RobotbitBridge;
  if(!bridge){console.error('Robotbit: BLE engine unavailable; previous UI preserved.');return;}
  const $=id=>document.getElementById(id);
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const values=[0,0,0,0],pointers=[null,null,null,null],motionEpoch=[0,0,0,0];
  const motors=[
    {name:'BASE',pin:'P12',number:'01',axis:'x',negative:'ESQUERDA',positive:'DIREITA',color:'#80e7d1'},
    {name:'BRAÇO',pin:'P13',number:'02',axis:'y',negative:'TRÁS',positive:'FRENTE',color:'#8eafff'},
    {name:'PULSO',pin:'P14',number:'03',axis:'y',negative:'BAIXAR',positive:'SUBIR',color:'#cca4ff'},
    {name:'GARRA',pin:'P8',number:'04',axis:'x',negative:'ABRIR',positive:'FECHAR',color:'#ffb58e'}
  ];
  const app=document.createElement('div');
  app.id='quadController';
  app.setAttribute('role','region');
  app.setAttribute('aria-label','Robotbit Control com quatro analógicos');
  app.innerHTML=[
    '<header class="quad-header">',
      '<div class="quad-brand"><div class="quad-logo" aria-hidden="true"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v6M7 9h10l2 5-7 4-7-4 2-5Z"/><path d="m6 14-3 5 4 3 3-5m8-3 3 5-4 3-3-5"/><circle cx="12" cy="13" r="1.2" fill="currentColor"/></svg></div>',
      '<div class="quad-brand-copy"><strong>ROBOTBIT <em>CONTROL</em></strong><small>QUAD ENGINE / V6.1</small></div></div>',
      '<div class="quad-status" id="quadStatus" data-state="offline" role="status" aria-live="polite">',
      '<i></i><span id="quadStatusText">Desconectado</span></div>',
      '<div class="quad-header-actions">',
      '<button type="button" class="quad-btn" id="quadConnect">Bluetooth</button>',
      '<button type="button" class="quad-btn primary" id="quadEnable" disabled>Habilitar</button>',
      '<button type="button" class="quad-btn icon" id="quadDisconnect" title="Desconectar Bluetooth" aria-label="Desconectar Bluetooth" disabled>⏻</button>',
      '<button type="button" class="quad-btn stop" id="quadStop" aria-label="Parar e bloquear os quatro motores">■ PARAR</button>',
      '<button type="button" class="quad-btn icon" id="quadHelp" aria-label="Ajuda e segurança" title="Ajuda e diagnóstico Bluetooth">?</button>',
      '</div>',
    '</header>',
    '<div class="quad-board" id="quadBoard" aria-label="Quatro analógicos"></div>',
    '<footer class="quad-footer"><div class="quad-speed" role="group" aria-label="Velocidade por passo">',
    '<span class="quad-footer-label">MOVIMENTO</span>',
    '<button type="button" class="quad-speed-button" data-quad-speed="1" aria-pressed="true">PRECISO</button>',
    '<button type="button" class="quad-speed-button" data-quad-speed="2" aria-pressed="false">NORMAL</button>',
    '<button type="button" class="quad-speed-button" data-quad-speed="3" aria-pressed="false">RÁPIDO</button>',
    '</div><div class="quad-hint" id="quadHint" role="status" aria-live="polite">4 eixos independentes · solte para parar</div><span class="quad-link-state" id="quadLinkState" title="Tempo médio de escrita BLE, não é latência física do motor">BLE —</span></footer>'
  ].join('');
  const pads=[];
  const board=app.querySelector('#quadBoard');
  for(let i=0;i<motors.length;i++){
    const m=motors[i],card=document.createElement('section');
    card.className='quad-card';card.style.setProperty('--qc',m.color);
    card.dataset.active='false';card.style.setProperty('--q-progress','0%');
    const symbolPaths=[
      '<path d="M12 3v3M4 11c2-4 5-5 8-5s6 1 8 5M4 17h16M7 17V13h10v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      '<path d="M5 20h14M8 20v-8l5-5 4 3-5 6v4M15 7l2-2 3 3-3 2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
      '<path d="M4 18h16M8 18l4-12 4 12M8 8l4-4 4 4M12 17v4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>'
    ];
    const icon=i===3?
      '<svg class="quad-claw-model" viewBox="0 0 52 34" fill="none" aria-hidden="true"><path d="M26 27V20M20 28H32M21 20H31" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><g class="quad-finger-left"><path d="M22 18h-6c-2 0-3-2-3-4V7m0 0 5-3" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><g class="quad-finger-right"><path d="M30 18h6c2 0 3-2 3-4V7m0 0-5-3" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></g><circle cx="26" cy="20" r="3" fill="currentColor" opacity=".55"/></svg>':
      '<svg class="quad-motor-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">'+symbolPaths[i]+'</svg>';
    card.innerHTML=[
      '<div class="quad-card-head">',
        '<div class="quad-card-title"><span class="quad-index">CH / 0'+(i+1)+'</span><strong>'+m.name+'</strong><small>CONTROLE '+m.pin+'</small></div>',
        '<div class="quad-card-meta">'+icon+'<span class="quad-chip">'+m.pin+'</span></div>',
      '</div>',
      '<div class="quad-stick-area">',
      '<div class="quad-stick" data-dir="'+m.axis+'" tabindex="0" role="slider" ',
      'aria-label="'+m.name+': '+m.negative+' / '+m.positive+'" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0">',
      '<span class="quad-stick-guide"></span><span class="quad-stick-notch"></span><span class="quad-stick-center-mark"></span>',
      '<span class="quad-thumb"></span></div></div>',
      '<div class="quad-card-foot"><span>'+m.negative+'</span><b>0%</b><span>'+m.positive+'</span></div>',
      '<div class="quad-power-line" aria-hidden="true"><div></div></div>'
    ].join('');
    board.appendChild(card);
    const stick=card.querySelector('.quad-stick'),thumb=card.querySelector('.quad-thumb');
    const output=card.querySelector('.quad-card-foot b');
    // Avoid layout thrashing: measure at touch-down, animate on RAF.
    let geometry=null,frame=0;
    function measure(){
      const rect=stick.getBoundingClientRect();
      const size=thumb.offsetWidth||rect.width*.4;
      geometry={
        x:rect.left+rect.width/2,
        y:rect.top+rect.height/2,
        travel:Math.max(1,(rect.width-size)/2-8)
      };
    }
    function draw(){
      frame=0;
      if(!geometry)measure();
      const v=values[i],travel=geometry.travel;
      const x=m.axis==='x'?travel*v:0;
      const y=m.axis==='y'?-travel*v:0;
      thumb.style.transform='translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),0)';
      const pct=Math.round(v*100);
      output.textContent=(pct>0?'+':'')+pct+'%';
      stick.setAttribute('aria-valuenow',String(pct));
      stick.setAttribute('aria-valuetext',v===0?'Centro':(v>0?m.positive:m.negative)+' '+Math.abs(pct)+'%');
      card.dataset.active=v===0?'false':'true';
      card.style.setProperty('--q-progress',(Math.abs(v)*100).toFixed(1)+'%');
    }
    function paint(next,fromInput=false){
      const v=clamp(next,-1,1);
      if(v===values[i]&&geometry)return;
      if(v===0&&values[i]!==0||v!==0&&values[i]!==0&&Math.sign(v)!==Math.sign(values[i]))
        motionEpoch[i]++;
      values[i]=v;
      if(!frame)frame=requestAnimationFrame(draw);
      if(fromInput){
        bridge.activity();
        if(v!==0)bridge.poke?.();
      }
    }
    function move(e){
      if(!geometry)measure();
      const next=m.axis==='x'?(e.clientX-geometry.x)/geometry.travel:(geometry.y-e.clientY)/geometry.travel;
      const clipped=clamp(next,-1,1);
      paint(Math.abs(clipped)<.045?0:Math.round(clipped*1000)/1000,true);
    }
    function release(id){
      if(id!==null&&pointers[i]!==id)return;
      pointers[i]=null;paint(0,true);
    }
    stick.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      if(pointers[i]!==null||!bridge.snapshot().armed)return;
      e.preventDefault();measure();pointers[i]=e.pointerId;
      try{stick.setPointerCapture(e.pointerId);}catch(err){}
      move(e);
      if(navigator.vibrate)navigator.vibrate(5);
    });
    stick.addEventListener('pointermove',e=>{
      if(pointers[i]!==e.pointerId)return;
      e.preventDefault();move(e);
    });
    stick.addEventListener('pointerup',e=>release(e.pointerId));
    stick.addEventListener('pointercancel',e=>release(e.pointerId));
    stick.addEventListener('lostpointercapture',e=>release(e.pointerId));
    stick.addEventListener('keydown',e=>{
      const positive=m.axis==='x'?'ArrowRight':'ArrowUp';
      const negative=m.axis==='x'?'ArrowLeft':'ArrowDown';
      if(e.key===positive||e.key===negative){
        e.preventDefault();if(bridge.snapshot().armed)paint(e.key===positive?.78:-.78,true);
      }else if(e.key==='Escape')paint(0,true);
    });
    stick.addEventListener('keyup',e=>{
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))paint(0,true);
    });
    stick.addEventListener('blur',()=>{if(pointers[i]===null)paint(0,true);});
    pads.push({stick,paint,clearGeometry(){geometry=null;}});
  }
  const overlay=document.createElement('div');
  overlay.className='quad-overlay';
  overlay.id='quadOverlay';
  overlay.hidden=true;
  overlay.innerHTML=[
    '<section class="quad-dialog" role="dialog" aria-modal="true" aria-labelledby="quadDialogTitle">',
    '<button type="button" class="quad-btn icon quad-dialog-close" id="quadHelpClose" aria-label="Fechar ajuda">×</button>',
    '<div class="quad-dialog-eyebrow">QUAD ENGINE · CONEXÃO</div>',
    '<h2 id="quadDialogTitle">Sua garra, sob controle.</h2>',
    '<p>Conecte a micro:bit e depois toque em <b>Habilitar</b>. Teste os quatro eixos um de cada vez antes de fazer movimentos combinados.</p>',
    '<div class="quad-dialog-steps">',
      '<div><span>01</span> No iPhone, ative o beacio e permita acesso ao site no Safari. No Android, use Chrome.</div>',
      '<div><span>02</span> A micro:bit precisa executar um receptor Bluetooth UART. Se não aparecer, confira o projeto MakeCode e a configuração Bluetooth.</div>',
      '<div><span>03</span> Comece no modo Preciso, movimente suavemente um analógico por vez e observe os limites da garra.</div>',
      '<div><span>04</span> Tremor mesmo parada, estalos, aquecimento ou reinício indicam possível problema de alimentação ou mecânica. Interrompa os testes.</div>',
    '</div>',
    '<p class="quad-dialog-warning"><b>Segurança:</b> PARAR bloqueia comandos por software; não corta energia. A animação da garra é estimada pelos comandos, não por sensores.</p>',
    '<div class="quad-dialog-actions">',
      '<a class="quad-dialog-link" href="./bluetooth-test.html" target="_blank" rel="noopener noreferrer">Testar Bluetooth</a>',
      '<a class="quad-dialog-link" href="https://github.com/Pepeu2010/robotbit-control/blob/main/firmware/CONTROLE-SUAVE-V8.md" target="_blank" rel="noopener noreferrer">Calibrar motores</a>',
    '</div></section>'
  ].join('');
  app.appendChild(overlay);
  window.RobotbitFourAxes={
    active:true,values,pointers,motionEpoch,
    reset(){
      for(let i=0;i<4;i++){
        pointers[i]=null;
        pads[i].paint(0);
      }
    }
  };
  document.body.appendChild(app);
  document.body.classList.add('quad-interface');
  document.documentElement.classList.remove('quad-booting');
  const help=$('quadHelp'),helpClose=$('quadHelpClose');
  function showHelp(){
    window.RobotbitFourAxes.reset();
    if(bridge.snapshot().armed)void bridge.stop();
    overlay.hidden=false;
    helpClose.focus();
  }
  function hideHelp(){
    overlay.hidden=true;
    help.focus();
  }
  help.addEventListener('click',showHelp);
  helpClose.addEventListener('click',hideHelp);
  overlay.addEventListener('click',e=>{if(e.target===overlay)hideHelp();});
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();hideHelp();}});

  const connect=$('quadConnect'),enable=$('quadEnable'),disconnect=$('quadDisconnect');
  const stop=$('quadStop'),status=$('quadStatus'),statusText=$('quadStatusText');
  const hint=$('quadHint'),link=$('quadLinkState');let lastMessage='',busy=false;
  function refresh(){
    const state=bridge.snapshot();
    status.dataset.state=state.armed?'armed':state.connected?'connected':'offline';
    statusText.textContent=state.armed?'ATIVO':state.connected?'CONECTADO':busy?'PROCURANDO':'DESLIGADO';
    status.title=state.device||'Micro:bit não conectada';
    connect.disabled=!!state.connected||busy;
    enable.disabled=!state.connected||state.armed;
    disconnect.disabled=!state.connected;
    stop.classList.toggle('armed',!!state.armed);
    const diag=bridge.motorDiagnostics?.();
    link.textContent=state.connected&&diag?'BLE '+diag.latencyMs+'ms':'BLE —';
    app.querySelectorAll('[data-quad-speed]').forEach(el=>{
      el.setAttribute('aria-pressed',String(Number(el.dataset.quadSpeed)===state.speed));
    });
    if(!state.armed){
      for(let i=0;i<4;i++)if(values[i]!==0)pads[i].paint(0);
    }
  }
  connect.addEventListener('click',()=>{
    if(connect.disabled||busy)return;
    busy=true;refresh();
    // Direct requestDevice call from a real tap keeps beacio permission active.
    try{
      Promise.resolve(bridge.connect()).catch(err=>{
        console.error('Bluetooth error',err);
        hint.textContent='Conexão indisponível. Toque em ? para verificar.';
      }).finally(()=>{busy=false;refresh();});
    }catch(err){busy=false;refresh();hint.textContent='Erro ao iniciar Bluetooth. Toque em ?';}
  });
  enable.addEventListener('click',()=>{
    if(!enable.disabled)void bridge.enable();
  });
  disconnect.addEventListener('click',()=>{
    window.RobotbitFourAxes.reset();
    const btn=$('disconnect');if(btn&&!btn.disabled)btn.click();
  });
  stop.addEventListener('click',()=>{
    window.RobotbitFourAxes.reset();
    void bridge.stop();
  });
  app.querySelectorAll('[data-quad-speed]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const value=Number(btn.dataset.quadSpeed);
      if(value>=1&&value<=3)bridge.speed(value);
      refresh();
    });
  });
  const device=$('device');
  if(device&&window.MutationObserver){
    new MutationObserver(()=>{
      const msg=(device.textContent||'').trim();
      if(!msg||msg===lastMessage)return;
      lastMessage=msg;
      const snapshot=bridge.snapshot();
      if(snapshot.connected){
        hint.textContent=snapshot.armed?
          '4 analógicos habilitados · solte para parar':
          'Bluetooth conectado · toque em Habilitar';
      }else{
        hint.textContent=msg.length>114?msg.slice(0,111)+'…':msg;
        hint.title=msg;
      }
    }).observe(device,{childList:true,characterData:true,subtree:true});
  }
  window.addEventListener('robotbit:state',refresh);
  window.addEventListener('robotbit:command',e=>{
    const axis={L:0,R:0,B:1,F:1,D:2,U:2,O:3,C:3}[e.detail?.code];
    if(!Number.isInteger(axis))return;
    const el=pads[axis].stick.closest('.quad-card');
    el.classList.add('quad-tx');
    clearTimeout(el._quadTxTimer);
    el._quadTxTimer=setTimeout(()=>el.classList.remove('quad-tx'),160);
    if(axis===3){
      // Purely illustrative. This angle is NOT physical servo telemetry.
      const steps=Number(e.detail?.steps?.[3])||0;
      el.style.setProperty('--q-jaw-gap',Math.min(11,Math.max(1,6-steps*.13))+'px');
    }
  });
  window.addEventListener('robotbit:ble',e=>{
    if(e.detail?.ok===false)hint.textContent='Falha Bluetooth. Verifique micro:bit e beacio.';
  });
  window.addEventListener('robotbit:safety',()=>window.RobotbitFourAxes.reset());
  window.addEventListener('blur',()=>window.RobotbitFourAxes.reset());
  window.addEventListener('orientationchange',()=>window.RobotbitFourAxes.reset());
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)window.RobotbitFourAxes.reset();
  });
  window.addEventListener('resize',()=>{
    window.RobotbitFourAxes.reset();
    for(let i=0;i<4;i++){pads[i].clearGeometry();pads[i].paint(0);}
  },{passive:true});
  refresh();
  setInterval(refresh,500);
})();
