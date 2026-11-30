/* Robotbit Control 6.0: four independent analogs sharing existing BLE UART firmware. */
(() => {
  'use strict';
  const bridge=window.RobotbitBridge;
  if(!bridge){console.error('Robotbit: BLE engine unavailable; previous UI preserved.');return;}
  const $=id=>document.getElementById(id);
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const values=[0,0,0,0],pointers=[null,null,null,null];
  const motors=[
    {name:'BASE',pin:'P12',number:'01',axis:'x',negative:'ESQUERDA',positive:'DIREITA',color:'#80e7d1'},
    {name:'BRAÇO',pin:'P13',number:'02',axis:'y',negative:'TRÁS',positive:'FRENTE',color:'#8eafff'},
    {name:'PULSO',pin:'P14',number:'03',axis:'y',negative:'BAIXAR',positive:'SUBIR',color:'#cca4ff'},
    {name:'GARRA',pin:'P8',number:'04',axis:'x',negative:'ABRIR',positive:'FECHAR',color:'#ffb58e'}
  ];
  const app=document.createElement('div');
  app.id='quadController';
  app.setAttribute('role','application');
  app.setAttribute('aria-label','Robotbit Control com quatro analógicos');
  app.innerHTML=[
    '<header class="quad-header">',
      '<div class="quad-brand"><div class="quad-logo" aria-hidden="true">R₄</div>',
      '<div><strong>Robotbit Control</strong><small>QUAD ANALOG · V6.0</small></div></div>',
      '<div class="quad-status" id="quadStatus" data-state="offline" role="status" aria-live="polite">',
      '<i></i><span id="quadStatusText">Desconectado</span></div>',
      '<div class="quad-header-actions">',
      '<button type="button" class="quad-btn" id="quadConnect">Bluetooth</button>',
      '<button type="button" class="quad-btn primary" id="quadEnable" disabled>Habilitar</button>',
      '<button type="button" class="quad-btn icon" id="quadDisconnect" title="Desconectar Bluetooth" aria-label="Desconectar Bluetooth" disabled>⏻</button>',
      '<button type="button" class="quad-btn stop" id="quadStop" aria-label="Parar e bloquear os quatro motores">■ PARAR</button>',
      '</div>',
    '</header>',
    '<div class="quad-board" id="quadBoard" aria-label="Quatro analógicos"></div>',
    '<footer class="quad-footer"><div class="quad-speed" role="group" aria-label="Velocidade por passo">',
    '<span class="quad-footer-label">VELOCIDADE</span>',
    '<button type="button" class="quad-speed-button" data-quad-speed="1" aria-pressed="true">1°</button>',
    '<button type="button" class="quad-speed-button" data-quad-speed="2" aria-pressed="false">2°</button>',
    '<button type="button" class="quad-speed-button" data-quad-speed="3" aria-pressed="false">3°</button>',
    '</div><div class="quad-hint" id="quadHint" role="status">Solte o analógico para parar · 4 motores independentes</div></footer>'
  ].join('');
  const pads=[];
  const board=app.querySelector('#quadBoard');
  for(let i=0;i<motors.length;i++){
    const m=motors[i],card=document.createElement('section');
    card.className='quad-card';card.style.setProperty('--qc',m.color);
    card.dataset.active='false';
    card.innerHTML=[
      '<div class="quad-card-head">',
        '<div class="quad-card-title"><strong>'+m.name+'</strong><small>MOTOR '+m.number+'</small></div>',
        '<span class="quad-chip">'+m.pin+'</span>',
      '</div>',
      '<div class="quad-stick-area">',
      '<div class="quad-stick" data-dir="'+m.axis+'" tabindex="0" role="slider" ',
      'aria-label="'+m.name+': '+m.negative+' / '+m.positive+'" aria-valuemin="-100" aria-valuemax="100" aria-valuenow="0">',
      '<span class="quad-stick-guide"></span><span class="quad-stick-notch"></span>',
      '<span class="quad-thumb"></span></div></div>',
      '<div class="quad-card-foot"><span>'+m.negative+'</span><b>0%</b><span>'+m.positive+'</span></div>'
    ].join('');
    board.appendChild(card);
    const stick=card.querySelector('.quad-stick'),thumb=card.querySelector('.quad-thumb');
    const output=card.querySelector('.quad-card-foot b');
    function paint(next){
      const v=clamp(next,-1,1);values[i]=v;
      const rect=stick.getBoundingClientRect();
      const size=thumb.offsetWidth||rect.width*.39;
      const travel=Math.max(0,(rect.width-size)/2-9);
      const x=m.axis==='x'?travel*v:0,y=m.axis==='y'?-travel*v:0;
      thumb.style.transform='translate3d(calc(-50% + '+x+'px),calc(-50% + '+y+'px),0)';
      const pct=Math.round(v*100);
      output.textContent=(pct>0?'+':'')+pct+'%';
      stick.setAttribute('aria-valuenow',String(pct));
      stick.setAttribute('aria-valuetext',v===0?'Centro':(v>0?m.positive:m.negative)+' '+Math.abs(pct)+'%');
      card.dataset.active=v===0?'false':'true';
      bridge.activity();
    }
    function move(e){
      const r=stick.getBoundingClientRect();
      const size=thumb.offsetWidth||r.width*.39;
      const travel=Math.max(1,(r.width-size)/2-9);
      const next=m.axis==='x'?(e.clientX-r.left-r.width/2)/travel:(r.top+r.height/2-e.clientY)/travel;
      const clipped=clamp(next,-1,1);
      paint(Math.abs(clipped)<.055?0:Math.round(clipped*1000)/1000);
    }
    function release(id){
      if(id!==null&&pointers[i]!==id)return;
      pointers[i]=null;paint(0);
    }
    stick.addEventListener('pointerdown',e=>{
      if(e.pointerType==='mouse'&&e.button!==0)return;
      if(pointers[i]!==null||!bridge.snapshot().armed)return;
      e.preventDefault();pointers[i]=e.pointerId;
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
        e.preventDefault();if(bridge.snapshot().armed)paint(e.key===positive?.66:-.66);
      }else if(e.key==='Escape')paint(0);
    });
    stick.addEventListener('keyup',e=>{
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))paint(0);
    });
    stick.addEventListener('blur',()=>{if(pointers[i]===null)paint(0);});
    pads.push({stick,paint});
  }
  window.RobotbitFourAxes={
    active:true,values,pointers,
    reset(){
      for(let i=0;i<4;i++){
        pointers[i]=null;
        pads[i].paint(0);
      }
    }
  };
  document.body.appendChild(app);
  document.body.classList.add('quad-interface');

  const connect=$('quadConnect'),enable=$('quadEnable'),disconnect=$('quadDisconnect');
  const stop=$('quadStop'),status=$('quadStatus'),statusText=$('quadStatusText');
  const hint=$('quadHint');let lastMessage='';
  function refresh(){
    const state=bridge.snapshot();
    status.dataset.state=state.armed?'armed':state.connected?'connected':'offline';
    statusText.textContent=state.armed?'CONTROLE ATIVO':state.connected?'CONECTADO':'DESCONECTADO';
    status.title=state.device||'Micro:bit não conectada';
    connect.disabled=!!state.connected;
    enable.disabled=!state.connected||state.armed;
    disconnect.disabled=!state.connected;
    stop.classList.toggle('armed',!!state.armed);
    app.querySelectorAll('[data-quad-speed]').forEach(el=>{
      el.setAttribute('aria-pressed',String(Number(el.dataset.quadSpeed)===state.speed));
    });
    if(!state.armed){
      for(let i=0;i<4;i++)if(values[i]!==0)pads[i].paint(0);
    }
  }
  connect.addEventListener('click',()=>{
    // DOM click is invoked in the original user gesture for Web Bluetooth.
    const btn=$('connect');if(btn&&!btn.disabled)btn.click();
  });
  enable.addEventListener('click',()=>{
    const btn=$('enable');if(btn&&!btn.disabled)btn.click();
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
    if(pointers.some(p=>p!==null))window.RobotbitFourAxes.reset();
    else for(let i=0;i<4;i++)pads[i].paint(0);
  },{passive:true});
  refresh();
  setInterval(refresh,500);
})();
