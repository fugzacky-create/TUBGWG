const $ = (s) => document.querySelector(s);
const assets = {
  normalOffice: "The 'office'.jpg", officeAbe: "The 'office' Abe.jpg", officeMiku: "The 'office' Miku.jpg",
  officeBoth: "The 'office' both doors.jpg", officeMiddle: "The 'office' Door.jpg", officeSide: "The 'office'  side door.jpg",
  hardOffice: 'Hard mode Office.jpg', hardAbe: 'Hard mode Abe in Office.jpg', hardLocktrap: 'Hard mode Locktrap in office.jpg', teto: 'In office teto.png',
  towerOffice:'The tower Office.png', towerFire:'The fire.png', towerFireMkay:'The fire Mkayyman.png', towerMap:'The tower camera map.png', tower1:'The tower camera 1.jpg', tower2:'The tower camera 2.jpg', tower3:'The tower camera 3.jpg', tower4:'The tower Cam 4.jpeg', tower5:'The tower cam 5.jpg', tower6:'The tower cam 6.jpg', tower7:'The tower cam 7.jpg',
  cam1: 'Cam 1.jpg', cam2: 'Cam 2.jpg', cam3: 'Cam 3.jpg', cam4: 'Cam 4.jpg',
  Abe1: 'Cam 1 Abe.jpg', Abe2: 'Cam 2 Abe.jpg', Abe3: 'Cam 3 Abe.jpg', Miku1: 'Cam 1 Miku.jpg', Miku2: 'Cam 2 Miku.jpg', Miku3: 'Cam 3 Miku.jpg',
  Zowski1: 'Cam 1 Zowski.jpg', Zowski3: 'Cam 3 Zowski.jpg', Zowski4: 'Cam 4 Zowski.jpg', Mkayyman1: 'Cam 1 Mkayyman.jpg', Mkayyman2: 'Cam 2 Mkayyman.jpg', Mkayyman3: 'Cam 3 Mkayyman.jpg', Mkayyman4: 'Cam 4 Mkayyman.jpg',
  Nug4: 'Cam 4 Hard mode the Nug.jpg', kitchen: 'Cam 4 Hard mode.jpg', lock1: 'Cam 1 Locktrap(Phase 1).jpg', lock2: 'Cam 1 Locktrap(Phase 2).jpg', lock3: 'Cam 1 Locktrap(Phase 3).jpg', ad: 'Metaverse guy ad.jpg'
};
const camInfo = {1:['BATHROOM',assets.cam1],2:['CATACOMBS',assets.cam2],3:['HALLWAY',assets.cam3],4:['LAUNDRY',assets.cam4]};
const scareFiles = {Abe:'Abe_Jumpscare.gif',Miku:'Miku_jumpscare.gif',Zowski:'Zowski_jumpscare.gif',Mkayyman:'Mkayyman_jumpscare.gif',Nug:'The_Nug_Jumpscare.gif',Locktrap:'Locktrap_jumpscare.gif'};
let unlocked = JSON.parse(localStorage.getItem('tubgwg-unlocks') || '{"normal":0,"hard":0,"customNormal":false,"customHard":false}');
let mode='normal', custom=false, night=1, running=false, cameras=false, currentCam=1, power=100, elapsed=0, hour=0, timer=null, tickTimer=null;
let doors={middle:false,side:false}, maskOn=false, maskTimer=0, laundryBroken=false, laundryTimer=0, fridgeLocked=false, fridgeTimer=0, nugOut=false, doorLockout=0, adTimer=0, tetoTimer=0, fakeScare=false, death=false, shiftConfig={};
let temperature=72, atFire=false, fireMkay=false, cameraShutdown=0, hackedCams=new Set(), townhouseTimer=0, towerScore=Number(localStorage.getItem('tower-best')||0);
let cast=[], customAI={};
const images = (file)=>`url("${file}")`;

function initMenu(){
  $('#title-screen').classList.remove('hidden'); $('#game-screen').classList.add('hidden'); $('#custom-screen').classList.add('hidden'); $('#extras-screen').classList.add('hidden');
  const hardOpen=unlocked.normal>=3, customNormal=true, customHard=unlocked.hard>=3;
  const hard=$('#hard-choice'), cn=$('#custom-choice');
  hard.classList.toggle('locked',!hardOpen); hard.querySelector('span').textContent=hardOpen?'UNLOCKED':'LOCKED';
  const towerOpen=unlocked.hard>=1;
  const tower=$('#tower-choice');tower.classList.toggle('locked',!towerOpen);tower.querySelector('span').textContent=towerOpen?'BEST '+towerScore:'LOCKED';
  cn.classList.toggle('locked',!customNormal&&!customHard); cn.querySelector('span').textContent=(customNormal||customHard)?'UNLOCKED':'LOCKED';
  $('#save-note').textContent=`Normal ${unlocked.normal}/5  ·  Hard ${unlocked.hard}/5`;
}
function initExtras(){
  const renders=[['Abe','uploads/Abe_render.png'],['Miku','uploads/Miku_render.jpg'],['Zowski','uploads/Zowski_render.png'],['Mkayyman','uploads/Mkayyman_render.jpg'],['The Nug','uploads/The_Nug_render.png'],['Locktrap','uploads/Locktrap_render.png'],['Teto','uploads/Teto_render.jpg'],['Metaverse Guy','uploads/Metaverse_guy_render.png']];
  $('#render-gallery').innerHTML=renders.map(([name,file])=>`<figure class="extras-card"><img src="${file}" alt="${name} character render"><figcaption>${name}</figcaption></figure>`).join('');
  const scares=Object.entries(scareFiles).map(([name,file])=>[name==='Nug'?'The Nug':name,file]);
  $('#scare-gallery').innerHTML=scares.map(([name,file])=>`<figure class="extras-card"><img src="${file}" alt="${name} jumpscare"><figcaption>${name}</figcaption></figure>`).join('');
  const locations=[['The Office',assets.normalOffice],['Bathroom · Cam 1',assets.cam1],['Catacombs · Cam 2',assets.cam2],['Hallway · Cam 3',assets.cam3],['Laundry · Cam 4',assets.cam4],['Hard Mode Office',assets.hardOffice]];
  $('#location-gallery').innerHTML=locations.map(([name,file])=>`<figure class="extras-card"><img src="${file}" alt="${name}"><figcaption>${name}</figcaption></figure>`).join('');
}
function renderCustom(){
  const rows = mode==='tower' ? ['Abe','Miku','Zowski','Mkayyman','Locktrap','The Nug','Metaverse Guy','Townhouse','Teto','Chirno'] : mode==='normal' ? ['Abe','Miku','Zowski','Mkayyman'] : ['Abe','The Nug','Metaverse Guy','Locktrap','Teto'];
  customAI={};
  const tabs=`<div class="custom-tabs"><button data-mode="normal" class="${mode==='normal'?'selected':''}">NORMAL</button><button data-mode="hard" class="${mode==='hard'?'selected':''}" ${unlocked.hard<3?'disabled':''}>HARD</button><button data-mode="tower" class="${mode==='tower'?'selected':''}" ${unlocked.hard<1?'disabled':''}>TOWER</button></div>`;
  const towerDefaults={Abe:4,Miku:4,Zowski:3,Mkayyman:2,Locktrap:3,'The Nug':3,'Metaverse Guy':3,Townhouse:2,Teto:2,Chirno:3};
  $('#custom-config').innerHTML=tabs+rows.map(name=>{const value=mode==='tower'?towerDefaults[name]:(name==='Abe'||name==='Miku'?8:name==='Locktrap'?6:0);return `<label class="custom-row"><span>${name}</span><span><input type="range" min="0" max="20" value="${value}" data-enemy="${name}"><output>${value}</output></span></label>`;}).join('');
  $('#custom-config').querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{if(b.disabled)return;mode=b.dataset.mode;renderCustom();});
  $('#custom-config').querySelectorAll('input').forEach(input=>{input.addEventListener('input',()=>input.nextElementSibling.textContent=input.value);});
}
function begin(which, isCustom=false){
  mode=which; custom=isCustom; night=isCustom?1:1; shiftConfig={};
  if(isCustom){$('#custom-screen').classList.remove('hidden');$('#title-screen').classList.add('hidden');renderCustom();return;}
  launchNight();
}
function launchNight(){
  $('#title-screen').classList.add('hidden');$('#custom-screen').classList.add('hidden');$('#game-screen').classList.remove('hidden');
  running=true; cameras=false; currentCam=1; power=100; elapsed=0; hour=0; doors={middle:false,side:false};maskOn=false;maskTimer=0;laundryBroken=false;laundryTimer=0;fridgeLocked=false;fridgeTimer=0;nugOut=false;doorLockout=0;adTimer=0;tetoTimer=0;fakeScare=false;death=false;
  temperature=72;atFire=false;fireMkay=false;cameraShutdown=0;hackedCams=new Set();townhouseTimer=0;
  configureCast();
  $('#mode-label').textContent=`${mode==='tower'?'THE TOWER':mode==='normal'?'NORMAL':'HARD'}${custom?' · CUSTOM':''}`;$('#night-label').textContent=custom?'CUSTOM NIGHT':mode==='tower'?`NIGHT ${night} · BEST ${towerScore}`:`NIGHT ${night}`;
  $('#end-card').classList.add('hidden');$('#alert-layer').classList.add('hidden');$('#jumpscare').classList.add('hidden');$('#mask-overlay').classList.add('hidden');
  $('#stage').classList.toggle('hard',mode==='hard');$('#stage').classList.toggle('tower',mode==='tower');$('#tower-temp').classList.toggle('hidden',mode!=='tower');$('#controls-hint').textContent=mode==='tower'?'SPACE · CAMERAS   M · MASK   R · FIRE':'SPACE · CAMERAS   ESC · CLOSE';
  showOffice();renderActions();updateHUD();
  clearInterval(timer);clearInterval(tickTimer);timer=setInterval(simStep,1000);tickTimer=setInterval(aiStep,1000);
  $('#tip').textContent=mode==='tower'?(custom?'Survive this custom night.':'Stay warm. Beat your best night.'):mode==='normal'?'Listen for footsteps.':'Watch the feeds. Stay ready.';
}
function configureCast(){
  const active=[];
  if(mode==='tower'){
    if(custom){$('#custom-config').querySelectorAll('input').forEach(i=>customAI[i.dataset.enemy]=Number(i.value));for(const [name,ai] of Object.entries(customAI))if(ai>0)active.push(makeActor(name,ai));}
    else {
      const factor=Math.min(2.4,1+(night-1)*.08);
      active.push(makeActor('Abe',Math.round((2+night*.48)*factor)),makeActor('Miku',Math.round((2+night*.45)*factor)));
      if(night>=2)active.push(makeActor('Zowski',Math.round((1+night*.3)*factor)),makeActor('Locktrap',Math.round((1+night*.28)*factor)),makeActor('The Nug',Math.round((1+night*.25)*factor)),makeActor('Mkayyman',Math.round(night*.3)));
      if(night>=3)active.push(makeActor('Metaverse Guy',Math.round((1+night*.25)*factor)));
      if(night>=4)active.push(makeActor('Teto',Math.round(night*.25)));
      if(night>=5)active.push(makeActor('Townhouse',Math.round(night*.25)));
      if(night>=6)active.push(makeActor('Chirno',Math.round(night*.25)));
    }
  } else if(custom){$('#custom-config').querySelectorAll('input').forEach(i=>customAI[i.dataset.enemy]=Number(i.value));
    for(const [name,ai] of Object.entries(customAI))if(ai>0)active.push(makeActor(name,ai));
  } else if(mode==='normal'){
    active.push(makeActor('Abe',[1,2,3,4,5][night-1]||1));active.push(makeActor('Miku',[1,2,3,4,5][night-1]||1));
    if(night>=2)active.push(makeActor('Zowski',night+1));if(night>=3)active.push(makeActor('Mkayyman',night+1));
  } else {
    active.push(makeActor('Abe',night+1));active.push(makeActor('The Nug',night>=4?night: night===1?7:0));
    if(night>=2)active.push(makeActor('Metaverse Guy',night+1),makeActor('Locktrap',night+1));if(night>=3)active.push(makeActor('Teto',night+1));
  }
  cast=active;
  for(const actor of cast){if(mode==='tower'){const starts={Abe:2,Miku:2,Zowski:4,'The Nug':4,Locktrap:1,'Metaverse Guy':0,Mkayyman:0,Townhouse:0,Teto:0,Chirno:2};actor.pos=starts[actor.name]??0;}else{if(actor.name==='Abe')actor.pos=mode==='normal'?1:3; if(actor.name==='Miku')actor.pos=2;if(actor.name==='Zowski')actor.pos=1;if(actor.name==='The Nug')actor.pos=4;if(actor.name==='Locktrap')actor.pos=1;}}
}
function makeActor(name, ai){return {name,ai,pos:name==='Abe'&&mode==='hard'?3:1,stage:1,move:0,active:true,warning:0,late:false};}

function scene(file){$('#scene').style.backgroundImage=images(file);}
function showOffice(){
  cameras=false;$('#camera-view').classList.add('hidden');$('#room-label').textContent=mode==='hard'?'OFFICE · MASK REQUIRED':mode==='tower'?(atFire?'FIRE · WARMING':'THE TOWER OFFICE'):'THE OFFICE';
  if(mode==='tower'){const abe=cast.some(a=>a.name==='Abe'&&a.pos==='office'),miku=cast.some(a=>a.name==='Miku'&&a.pos==='office'),chirno=cast.some(a=>a.name==='Chirno'&&a.pos==='office'),lock=cast.some(a=>a.name==='Locktrap'&&a.pos==='office'),town=townhouseTimer>0;
    $('#chirno-office-image').classList.toggle('hidden',!chirno||atFire);
    scene(atFire?(fireMkay?assets.towerFireMkay:assets.towerFire):chirno?assets.towerOffice:lock?'Locktrap in office render(The tower).png':town?'The tower townhouse in office.png':abe&&miku?'Thw tower both miku and abe in office.png':abe?'The tower Abe in office.png':miku?(doors.side?'The tower miku in office ledt door closed.png':'The tower miku in office.png'):assets.towerOffice);
    renderActions();return;
  }
  $('#chirno-office-image').classList.add('hidden');
  const abe=cast.some(a=>a.name==='Abe'&&a.pos==='office'),miku=cast.some(a=>a.name==='Miku'&&a.pos==='office'),lock=cast.some(a=>a.name==='Locktrap'&&a.pos==='office');
  if(mode==='hard')scene(lock?assets.hardLocktrap:abe?assets.hardAbe:assets.hardOffice);
  else scene(abe&&miku?assets.officeBoth:abe?assets.officeAbe:miku?assets.officeMiku:doors.middle&&doors.side?assets.officeBoth:doors.middle?assets.officeMiddle:doors.side?assets.officeSide:assets.normalOffice);
  renderActions();
}
function showCamera(){
  if(mode==='tower'&&cameraShutdown>0){$('#tip').textContent=`CAMERAS OFFLINE · ${cameraShutdown}s`;return;}
  cameras=true;$('#camera-view').classList.remove('hidden');$('#room-label').textContent=`CAM ${currentCam} · ${mode==='tower'?towerCamNames[currentCam]:camInfo[currentCam][0]}`;
  if(mode==='tower'){
    $('#cam-name').textContent=`CAM ${currentCam} · ${towerCamNames[currentCam]}${hackedCams.has(currentCam)?' · HACKED':''}`;
    let bg=[assets.tower1,assets.tower2,assets.tower3,assets.tower4,assets.tower5,assets.tower6,assets.tower7][currentCam-1];
    const at=cast.filter(a=>a.active&&a.pos===currentCam);
    const overlays={1:{Locktrap:[assets.tower1,'The tower camera 1(Locktrap phase one).jpg','The tower camera 1(Locktrap phase two).jpg','The tower camera 1(Locktrap phase three).jpg']},2:{Abe:'The tower camera 2 Abe.jpg',Miku:'The tower camera 2 miku.jpg',both:'The tower camera 2 Abe and miku.jpg'},3:{Abe:'The tower camera 3 Abe.jpg',Miku:'The tower camera 3 miku.jpg',both:'The tower camera 3 miku and abe.jpg',Zowski:'The tower cam 3 Zowski.jpg',Chirno:'The tower cam 3 Chirno.jpg'},4:{Zowski:'The tower cam 4 zowski.jpg','The Nug':'The tower camera 4 Nug trapped.jpg'},5:{Abe:'The tower cam 5 Abe.jpg',Zowski:'The tower cam 5 Zowski.jpg',both:'The tower cam 5 Zowski and abe.jpg'},6:{Abe:'The tower cam 6 Abe.jpg'},7:{Miku:'Thw tower Cam 7 Miku.jpg'}};
    const names=at.map(a=>a.name);if(names.includes('Abe')&&names.includes('Miku'))bg=overlays[currentCam]?.both||bg;else {for(const a of at){if(a.name==='Locktrap')bg=overlays[1].Locktrap[a.stage]||bg;else if(overlays[currentCam]?.[a.name])bg=overlays[currentCam][a.name];}}
    if(hackedCams.has(currentCam))bg='Metaverse guy camera hack.jpg';
    $('#cam-picture').style.backgroundImage=images(bg);$('#cam-caption').textContent=hackedCams.has(currentCam)?'SIGNAL HIJACKED':at.map(a=>a.name.toUpperCase()).join('  /  ')||'NO MOVEMENT DETECTED';renderCameraButtons();renderActions();return;
  }
  $('#room-label').textContent=`CAM ${currentCam} · ${camInfo[currentCam][0]}`;
  $('#cam-name').textContent=`CAM ${currentCam} · ${mode==='hard'&&currentCam===4?'KITCHEN':camInfo[currentCam][0]}`;
  let bg= mode==='hard'&&currentCam===4?assets.kitchen:camInfo[currentCam][1];
  const at=cast.filter(a=>a.active&&a.pos===currentCam);
  for(const actor of at){const f=actor.name.replaceAll(' ','');let map={Abe:{1:assets.Abe1,2:assets.Abe2,3:assets.Abe3},Miku:{1:assets.Miku1,2:assets.Miku2,3:assets.Miku3},Zowski:{1:assets.Zowski1,3:assets.Zowski3,4:assets.Zowski4},Mkayyman:{1:assets.Mkayyman1,2:assets.Mkayyman2,3:assets.Mkayyman3,4:assets.Mkayyman4},'The Nug':{4:assets.Nug4},'Locktrap':{1:[assets.lock1,assets.lock2,assets.lock3][actor.stage-1]}};
    if(actor.name==='Metaverse Guy'){continue;} if(map[actor.name]?.[currentCam])bg=map[actor.name][currentCam];
  }
  $('#cam-picture').style.backgroundImage=images(bg);$('#cam-caption').textContent=at.map(a=>a.name==='The Nug'?'THE NUG · FRIDGE':a.name==='Locktrap'?`LOCKTRAP · PHASE ${a.stage}`:a.name.toUpperCase()).join('  /  ')||'NO MOVEMENT DETECTED';
  renderCameraButtons();renderActions();
}
const towerCamNames={1:'BATHROOM',2:'POOL BEDROOM',3:'ENDLESS HALL',4:'KITCHEN',5:'WASHING MACHINE',6:'UPSIDE-DOWN HALL',7:'MEAT HALL'};
function renderCameraButtons(){
  if(mode==='tower'){
    const art={1:'The tower Cam 1 Button(top right of the map).jpg',2:'The tower Cam 2 Button(bottom right of the map).jpg',3:'The tower Cam 3 Button(middle of the map).jpg',4:'The tower Cam 4 Button(bottom middle of the map).jpg',5:'The tower Cam 4 Button(top middle of the map).jpg',6:'The tower Cam 6 Button(top left of the map).jpg',7:'The tower Cam 7 Button(bottom left of the map).jpg'};
    $('#camera-map').style.backgroundImage=`url("${assets.towerMap}")`;
    $('#camera-map').innerHTML=Object.keys(art).map(n=>`<button class="cam-button tower-cam cam${n} ${currentCam===Number(n)?'active':''}" data-cam="${n}" aria-label="CAM ${n} · ${towerCamNames[n]}"><img src="${art[n]}" alt="Cam ${n}"></button>`).join('')+`<button class="tower-powerdown" data-powerdown>POWER DOWN CAMS</button>`;
    $('#camera-map').querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{if(hackedCams.has(Number(b.dataset.cam))){$('#tip').textContent='THIS CAMERA IS HACKED';return;}currentCam=Number(b.dataset.cam);showCamera();});
    $('#camera-map').querySelector('[data-powerdown]').onclick=()=>{cameras=false;cameraShutdown=5;hackedCams.clear();$('#camera-view').classList.add('hidden');$('#tip').textContent='CAMERAS POWERING BACK UP';showOffice();};return;
  }
  $('#camera-map').style.backgroundImage=`url("Camera Map.png")`;
  const labels={1:'CAM 1',2:'CAM 2',3:'CAM 3',4:mode==='hard'?'KITCHEN':'CAM 4'};
  const buttonArt={1:'Cam 1 Button(top left of the map).jpg',2:'Cam 2 Button(lowrr middle of the map).jpg',3:'Cam 3 Button(upper middle of the map).jpg',4:'Cam 4 Button(top right of the map).jpg'};
  $('#camera-map').innerHTML=Object.keys(labels).map(n=>`<button class="cam-button cam${n} ${currentCam===Number(n)?'active':''}" data-cam="${n}" aria-label="${labels[n]}"><img src="${buttonArt[n]}" alt="${labels[n]}"></button>`).join('');
  $('#camera-map').querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>{currentCam=Number(b.dataset.cam);showCamera();});
}
function renderActions(){
  const root=$('#office-controls');root.innerHTML='';
  if(cameras){
    if(mode==='tower'&&currentCam===4&&cast.some(a=>a.name==='The Nug'&&a.pos===4&&!nugOut))addTextAction(root,fridgeLocked?'Fridge locked':'Lock the fridge','LOCK FRIDGE','fridge-action',()=>{fridgeLocked=true;fridgeTimer=7;const nug=cast.find(a=>a.name==='The Nug');if(nug)nug.move=0;$('#tip').textContent='The fridge is locked.';renderActions();});
    if(mode==='tower'&&currentCam===5&&laundryBroken)addTextAction(root,'Reset washing machine','RESET WASHER','reset-action',()=>{laundryBroken=false;const z=cast.find(a=>a.name==='Zowski');if(z){z.pos=3;z.move=0;}$('#tip').textContent='Washing machine reset.';showCamera();});
    if(mode==='hard'&&currentCam===4&&cast.some(a=>a.name==='The Nug'&&a.pos===4))addAction(root,'Lock fridge','Lock fridge button.jpg','fridge-action',()=>{fridgeLocked=true;fridgeTimer=5;const nug=cast.find(a=>a.name==='The Nug');if(nug)nug.move=0;$('#tip').textContent='Fridge locked for a moment.';renderActions();});
    if(mode==='normal'&&cast.some(a=>a.name==='Zowski'&&a.pos===4)&&laundryBroken)addAction(root,'Reset laundry','Reset laundry button.jpg','reset-action',resetLaundry);
  } else if(mode==='tower'){
    if(!atFire){addAction(root,maskOn?'Take off mask':'Put on mask','Mask.png','mask-action',towerMask);addAction(root,doors.side?'Open left door':'Close left door','Close left door button (the tower).jpg','side-action',()=>{if(townhouseTimer<=0)toggleDoor('side');});addAction(root,doors.middle?'Open right door':'Close right door','Close Right door button (the tower).jpg','middle-action',()=>{if(townhouseTimer<=0)toggleDoor('middle');});
      if(cast.some(a=>a.name==='Locktrap'&&a.pos!=='office'))addTextAction(root,'Shock Locktrap','SHOCK · 5% POWER','shock-action',shockLocktrap);
      if(cast.some(a=>a.name==='The Nug'&&a.pos===4&&!nugOut))addTextAction(root,fridgeLocked?'Fridge locked':'Lock the fridge','LOCK FRIDGE','fridge-action',()=>{fridgeLocked=true;fridgeTimer=7;const nug=cast.find(a=>a.name==='The Nug');if(nug)nug.move=0;$('#tip').textContent='The fridge is locked.';renderActions();});
    }
  } else if(mode==='normal'){
    if(doors.side)addTextAction(root,'Open left door','OPEN LEFT','side-action',()=>toggleDoor('side'),doorLockout>0,true);else addAction(root,'Close left door','Close side door button.jpg','side-action',()=>toggleDoor('side'));
    if(doors.middle)addTextAction(root,'Open middle door','OPEN MIDDLE','middle-action',()=>toggleDoor('middle'),doorLockout>0,true);else addAction(root,'Close middle door','Close middle door button.jpg','middle-action',()=>toggleDoor('middle'));
    root.querySelectorAll('.action-image').forEach(button=>{if(doorLockout>0){button.style.opacity='.35';button.style.pointerEvents='none';}});
  } else {
    addAction(root,maskOn?'Take off mask':'Put on mask','Put on mask button.jpg','mask-action',()=>toggleMask());
    if(cast.some(a=>a.name==='Locktrap'&&a.pos!== 'office'))addAction(root,'Shock','Shock button.jpg','shock-action',shockLocktrap);
  }
}
function addAction(root,alt,file,cls,fn){const i=document.createElement('img');i.src=file;i.alt=alt;i.className=`action-image ${cls}`;i.onclick=fn;root.append(i);}
function addTextAction(root,label,text,cls,fn,disabled=false,active=false){const b=document.createElement('button');b.className=`action-button ${cls}${active?' active':''}`;b.textContent=text;b.disabled=disabled;b.onclick=fn;root.append(b);}
function toggleDoor(which){if(doorLockout>0)return;doors[which]=!doors[which];showOffice();}
function toggleMask(){
  if(maskOn){maskOn=false;maskTimer=0;$('#mask-overlay').classList.add('hidden');$('#tip').textContent='Mask removed.';}
  else {maskOn=true;maskTimer=2.4;$('#mask-overlay').classList.remove('hidden');$('#tip').textContent='Hold still. Wait for it to leave.';}
  showOffice();
}
function towerMask(){if(townhouseTimer>0){townhouseTimer=0;maskOn=false;maskTimer=0;$('#mask-overlay').classList.add('hidden');$('#tip').textContent='Townhouse left the office.';showOffice();return;}toggleMask();}
function shockLocktrap(){const cost=mode==='tower'?5:10;if(power<cost)return;power-=cost;const actor=cast.find(a=>a.name==='Locktrap');if(actor){actor.stage=1;actor.pos=1;actor.move=0;actor.warning=0;actor.late=false;$('#tip').textContent=`Locktrap shocked back to phase one. −${cost}% power`; }updateHUD();if(cameras)showCamera();}
function resetLaundry(){laundryBroken=false;laundryTimer=0;const z=cast.find(a=>a.name==='Zowski');if(z){z.pos=1;z.move=0;}$('#tip').textContent='The washing machine is running again.';showCamera();}
function enterCameras(){if(!running||death)return;if(cameras){showOffice();return;}if(maskOn)return;currentCam=1;showCamera();}
function simStep(){
  if(!running||death)return;elapsed++;
  const newHour=Math.min(6,Math.floor(elapsed/(mode==='tower'?15:18)));if(newHour>hour){hour=newHour;$('#clock').textContent=hour===0?'12 AM':`${hour} AM`;}
  if(mode==='tower'){
    if(atFire&&!fireMkay)temperature=Math.min(100,temperature+4.5);else temperature=Math.max(0,temperature-(fireMkay&&atFire?2.4:.95));
    if(temperature<=0){lose('Chirno');return;}
    if(fireMkay&&atFire&&temperature<25){lose('Mkayyman');return;}
    if(cameraShutdown>0&&--cameraShutdown===0){$('#tip').textContent='CAMERAS RESTORED';if(cameras)showCamera();}
    if(townhouseTimer>0&&--townhouseTimer===0){maskOn=false;doors={middle:false,side:false};$('#mask-overlay').classList.add('hidden');$('#tip').textContent='Townhouse left the office.';if(!cameras)showOffice();}
    if(tetoTimer>0&&--tetoTimer===0)lose('Miku');
    if(fridgeLocked&&fridgeTimer>0&&--fridgeTimer===0){fridgeLocked=false;$('#tip').textContent='The fridge latch clicked open.';}
    if(nugOut)lose('Nug');
    $('#temp-value').textContent=`${Math.round(temperature)}°`;$('#temp-fill').style.width=`${temperature}%`;$('#temp-fill').style.background=temperature<25?'#ed3d35':'var(--acid)';
  }
  const use=1+(cameras?1:0)+(doors.middle?1:0)+(doors.side?1:0)+(laundryBroken?1:0);power=Math.max(0,power-(0.25+use*0.12));
  if(maskTimer>0){maskTimer--;if(!maskTimer){maskOn=false;$('#mask-overlay').classList.add('hidden');if(!cameras)showOffice();}}
  if(doorLockout>0){doorLockout--;if(!doorLockout)renderActions();}
  if(laundryBroken){laundryTimer--;if(laundryTimer<=0)lose('Zowski');}
  if(mode!=='tower'&&fridgeLocked&&fridgeTimer>0&&--fridgeTimer===0){fridgeLocked=false;$('#tip').textContent='The fridge latch is loose again.';if(cameras)renderActions();}
  if(nugOut&&!fridgeLocked)lose('Nug');
  if(adTimer>0&&--adTimer===0)removeAd();
  if(mode!=='tower'&&tetoTimer>0&&--tetoTimer===0)lose('Miku');
  if(power<=0){doors={middle:false,side:false};if(Math.random()<.06)lose(mode==='hard'?'Locktrap':'Abe');}
  updateHUD();if(hour>=6)winNight();
}
function aiStep(){
 if(!running||death)return;const speed=(mode==='hard'?1.05:1)+(night-1)*.12;
 if(mode==='tower'){
   towerAiStep(speed);if(cameras)showCamera();else showOffice();return;
 }
 for(const a of cast){if(!a.active)continue;a.move++;
   if(a.name==='Mkayyman'){
     if(a.warning>0){a.warning--;if(a.warning===0){doorLockout=5;fakeScare=true;flashMkay();}continue;}
     if(a.ai>0&&Math.random()<(.016*a.ai/8)*speed){a.pos=Math.ceil(Math.random()*4);if(cameras&&a.pos===currentCam){a.warning=3;$('#tip').textContent='SOMETHING IS IN THIS FEED — CLOSE CAMERAS';} }
     continue;
   }
   if(a.name==='Metaverse Guy'){
     if(a.ai>0&&adTimer===0&&Math.random()<.015*a.ai/8){adTimer=7;showAd();}continue;
   }
   if(a.name==='Teto'){
     if(a.ai>0&&tetoTimer===0&&Math.random()<.012*a.ai/8){tetoTimer=4;showTeto();}continue;
   }
   if(a.name==='The Nug'){
     if(a.pos===4&&!fridgeLocked){if(++a.move===12)$('#tip').textContent='Something is moving in the fridge…';if(a.move>23){nugOut=true;$('#tip').textContent='THE NUG GOT OUT';}}else if(fridgeLocked){a.move=0;}continue;
   }
   if(a.name==='Zowski'&&cast.some(other=>(other.name==='Abe'||other.name==='Miku')&&other.pos===1))continue;
   let interval=Math.max(3,Math.round((11-a.ai*.35)/speed));if(custom)interval=Math.max(2,Math.round(24/(a.ai||1)/speed));if(a.name==='Miku')interval=Math.max(2,Math.round(interval*.65));
   if(a.move<interval)continue;a.move=0;
   if(a.name==='Locktrap'){a.stage=Math.min(3,a.stage+1);if(a.stage>=3){a.late=true;if(Math.random()<.28)advance(a);}else {a.pos=1;}if(cameras)showCamera();continue;}
   advance(a);
 }
}
function towerAiStep(speed){
  for(const a of cast){if(!a.active)continue;a.move++;
    if(a.name==='Metaverse Guy'){
      if(a.ai>0&&cameraShutdown===0&&Math.random()<.06*a.ai/5){const available=[1,2,3,4,5,6,7].filter(n=>!hackedCams.has(n));if(available.length){const n=available[Math.floor(Math.random()*available.length)];hackedCams.add(n);$('#tip').textContent=`CAM ${n} HACKED`;if(hackedCams.size===7){lose('Metaverse Guy');return;}}}continue;
    }
    if(a.name==='Teto'){if(a.ai>0&&tetoTimer===0&&Math.random()<.022*a.ai/4){tetoTimer=4;showTeto();}continue;}
    if(a.name==='Townhouse'){if(townhouseTimer===0&&Math.random()<.012*a.ai/3){townhouseTimer=8;doors={middle:false,side:false};$('#tip').textContent="What's pop'n homie cuh";if(!cameras)showOffice();}continue;}
    if(a.name==='Mkayyman'){if(atFire&&Math.random()<.07*a.ai/3){fireMkay=true;$('#tip').textContent='SOMETHING IS IN THE FIRE · TURN AWAY';showOffice();}continue;}
    if(a.name==='The Nug'){if(a.pos===4&&!fridgeLocked){if(++a.move>18){nugOut=true;$('#tip').textContent='THE NUG ESCAPED';}}else if(fridgeLocked)a.move=0;continue;}
    const interval=Math.max(3,Math.round((17-a.ai*1.2)/speed));if(a.move<interval)continue;a.move=0;
    if(a.name==='Locktrap'){a.stage=Math.min(3,a.stage+1);if(a.stage>=3){if(a.pos===1)a.pos='office';else if(a.pos==='office')attack(a);}continue;}
    if(a.name==='Zowski'){
      if(cast.some(o=>o.name!=='Zowski'&&o.pos===3))continue;
      if(a.pos===4)a.pos=3;else if(a.pos===3)a.pos=5;else if(a.pos===5&&!laundryBroken){laundryBroken=true;$('#tip').textContent='WASHER BROKEN · RESET IT';}continue;
    }
    if(a.name==='Chirno'){if(a.pos===2)a.pos=3;else if(a.pos===3)a.pos='office';else if(a.pos==='office')handleTowerChirno(a);continue;}
    if(a.name==='Abe'){if(a.pos===2)a.pos=3;else if(a.pos===3)a.pos=5;else if(a.pos===5)a.pos=6;else if(a.pos===6)a.pos='office';else if(a.pos==='office')attack(a);continue;}
    if(a.name==='Miku'){if(a.pos===2)a.pos=3;else if(a.pos===3)a.pos=7;else if(a.pos===7)a.pos='office';else if(a.pos==='office')attack(a);continue;}
  }
}
function advance(a){
 if(a.name==='Abe'||a.name==='Miku'){
   if(mode==='normal'){
    if(a.name==='Miku'){if(a.pos===1)a.pos=2;else if(a.pos===2)a.pos=3;else if(a.pos===3)a.pos='office';else if(a.pos==='office')attack(a);}
    else if(a.pos===1)a.pos=3;else if(a.pos===3)a.pos=2;else if(a.pos===2)a.pos='office';else if(a.pos==='office')attack(a);
   }else {if(a.pos===3)a.pos=2;else if(a.pos===2)a.pos='office';else if(a.pos==='office')attack(a);}
 }else if(a.name==='Zowski'){
   if(a.pos===1)a.pos=3;else if(a.pos===3)a.pos=4;else if(a.pos===4&&!laundryBroken){laundryBroken=true;laundryTimer=10;$('#tip').textContent='WASHER BROKEN · RESET IT NOW';if(cameras)showCamera();}
 }else if(a.name==='Locktrap'){
   if(a.stage>=3){if(a.pos===1)a.pos='office';else attack(a);}
 } else if(a.pos==='office')attack(a);else a.pos=a.pos===1?3:a.pos===3?2:a.pos===2?'office':1;
 if(cameras)showCamera();else showOffice();
}
function attack(actor){
 if(mode==='tower'){
  if(actor.name==='Chirno'){handleTowerChirno(actor);return;}
  const isLeft=actor.name==='Abe',isRight=actor.name==='Miku';
  if(townhouseTimer>0){$('#tip').textContent="Townhouse is blocking your view · MASK";return;}
  if(maskOn&&actor.name==='Locktrap'){actor.pos=1;actor.stage=1;return;}
  if((isLeft&&doors.side)||(isRight&&doors.middle)){actor.pos=isLeft?6:7;actor.move=0;$('#tip').textContent=`${actor.name} backed away from the door.`;return;}
  if(actor.name==='Locktrap'&&maskOn){actor.pos=1;actor.stage=1;return;}
  lose(actor.name);return;
 }
 if(mode==='normal'){
  const closed=actor.name==='Abe'?doors.middle:actor.name==='Miku'?doors.side:(doors.middle||doors.side);
  if(closed){actor.pos=actor.name==='Miku'?2:1;actor.move=0;$('#tip').textContent=`${actor.name} backed away from the door.`;return;}
 } else {
  if(maskOn&&actor.name==='Abe'){actor.pos=3;actor.move=0;return;}
  if(maskOn&&actor.name==='Locktrap'&&!actor.late){actor.pos=1;actor.stage=1;return;}
  if(actor.name==='Teto')return;
 }
 lose(actor.name);
}
function handleTowerChirno(actor){
 if(maskOn){actor.pos=2;actor.move=0;$('#tip').textContent='Chirno saw your mask and backed away.';return;}
 actor.pos=3;actor.move=0;temperature=Math.min(temperature,8);$('#tip').textContent='CHIRNO · MASK UP NEXT TIME · R TO WARM UP';flashTowerChirno();
}
function showAd(){const layer=$('#alert-layer');layer.innerHTML=`<div class="alert-ad" title="Click to dismiss"><img src="Metaverse guy ad.jpg" alt="Metaverse guy popup ad"><b>× CLICK TO CLOSE ×</b></div>`;layer.classList.remove('hidden');layer.querySelector('.alert-ad').onclick=()=>{adTimer=0;removeAd();$('#tip').textContent='Ad dismissed.';};}
function removeAd(){$('#alert-layer').classList.add('hidden');$('#alert-layer').innerHTML='';}
function showTeto(){const layer=$('#alert-layer');layer.innerHTML=`<div class="alert-ad teto-ad"><img src="In office teto.png" alt="Teto in the office"><b>CLICK TO SHOO TETO</b></div>`;layer.classList.remove('hidden');layer.querySelector('.alert-ad').onclick=()=>{tetoTimer=0;removeAd();$('#tip').textContent='Teto is gone.';};}
function flashMkay(){const old=$('#tip').textContent;$('#tip').textContent='MKAYYMAN GLITCH · DOORS DISABLED';$('#scare-image').src='Mkayyman_jumpscare.gif';$('#jumpscare').classList.remove('hidden');setTimeout(()=>{$('#jumpscare').classList.add('hidden');if(running&&!death)$('#tip').textContent=old;},800);if(cameras)showCamera();else showOffice();}
function flashTowerChirno(){if(death||!running)return;$('#scare-image').src='Chirno_Jumpscare.gif';$('#jumpscare').classList.remove('hidden');setTimeout(()=>{$('#jumpscare').classList.add('hidden');},900);}
function lose(name){if(death||!running)return;death=true;running=false;clearInterval(timer);clearInterval(tickTimer);const towerScares={Chirno:'Chirno_Jumpscare.gif','Metaverse Guy':'Metaverse_guy_jumpscare.gif',Townhouse:'The tower townhouse in office.png'};$('#scare-image').src=towerScares[name]||scareFiles[name]||'Abe_Jumpscare.gif';$('#jumpscare').classList.remove('hidden');
  try{const audio=new Audio('Fnaf2 Jumpscare.mp3');audio.volume=.55;audio.play().catch(()=>{});}catch{}
  setTimeout(()=>{$('#jumpscare').classList.add('hidden');showEnd(false,name);},1800);
}
function winNight(){if(!running)return;running=false;clearInterval(timer);clearInterval(tickTimer);if(!custom){if(mode==='normal')unlocked.normal=Math.max(unlocked.normal,night);else if(mode==='hard')unlocked.hard=Math.max(unlocked.hard,night);else towerScore=Math.max(towerScore,night);localStorage.setItem('tower-best',String(towerScore));localStorage.setItem('tubgwg-unlocks',JSON.stringify(unlocked));}showEnd(true);}
function showEnd(won,name=''){
 $('#end-card').classList.remove('hidden');$('#end-eyebrow').textContent=won?'SHIFT COMPLETE':'SHIFT FAILED';$('#end-title').textContent=won?'6 AM':'YOU DIED';
 $('#end-copy').textContent=won?(mode==='tower'?(custom?'Tower custom night survived.':`Night ${night} survived · best ${towerScore}.`):`${custom?'Custom':'Night '+night} survived. ${night<5?'Another night is waiting.':'You made it through all five nights.'}`):`${name} got into the office.`;
 const btn=$('#end-button');btn.textContent=won?'CONTINUE':'TRY AGAIN';btn.onclick=()=>{if(!won){launchNight();return;}if(custom){launchNight();return;}if(mode==='tower'){night++;launchNight();return;}if(night<5){night++;launchNight();}else{initMenu();}};
 if(!won)$('#end-card').dataset.mode='dead';else $('#end-card').dataset.mode='won';
}
function updateHUD(){ $('#power-value').textContent=`${Math.ceil(power)}%`;$('#power-fill').style.width=`${power}%`;$('#power-fill').style.background=power<20?'#e44b42':'var(--acid)';$('#usage').textContent='▮'.repeat(Math.min(5,1+(cameras?1:0)+(doors.middle?1:0)+(doors.side?1:0))); }

document.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();if(!$('#game-screen').classList.contains('hidden'))enterCameras();}if(e.code==='Escape'&&cameras)showOffice();if(e.code==='KeyM'&&(mode==='hard'||mode==='tower')&&running){if(mode==='tower')towerMask();else toggleMask();}if(e.code==='KeyR'&&mode==='tower'&&running&&!cameras){if(fireMkay&&atFire){fireMkay=false;atFire=false;$('#tip').textContent='You turned away from the fire. Get warm again soon.';}else{atFire=!atFire;if(atFire){doors={middle:false,side:false};$('#tip').textContent='Warming up. Press R to leave the fire.';}else $('#tip').textContent='Back at your office.';}showOffice();}});
$('#cam-close').onclick=()=>showOffice();$('#quit-button').onclick=()=>{running=false;clearInterval(timer);clearInterval(tickTimer);initMenu();};
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>{const action=b.dataset.action;if(action==='normal')begin('normal');if(action==='hard'&&unlocked.normal>=3)begin('hard');if(action==='tower'&&unlocked.hard>=1){mode='tower';custom=false;night=1;launchNight();}if(action==='custom'){mode=unlocked.hard>=3?'hard':'normal';$('#custom-screen').classList.remove('hidden');$('#title-screen').classList.add('hidden');renderCustom();}if(action==='extras'){initExtras();$('#extras-screen').classList.remove('hidden');$('#title-screen').classList.add('hidden');}if(action==='back')initMenu();});
$('#start-custom').onclick=()=>{$('#custom-config').querySelectorAll('input').forEach(i=>customAI[i.dataset.enemy]=Number(i.value));custom=true;night=1;launchNight();};
initMenu();
