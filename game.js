// ====================== Menu ======================
const menu = document.getElementById('menu');
const startBtn = document.getElementById('startBtn');
const howToBtn = document.getElementById('howToBtn');
const instructions = document.getElementById('instructions');

startBtn.addEventListener('click', ()=>{
  menu.style.display='none';
  document.getElementById('game').style.display='block';
  initGame();
});

howToBtn.addEventListener('click', ()=>{
  instructions.style.display = instructions.style.display==='none'?'block':'none';
});

// ====================== Jogo ======================
function initGame(){
  const player = document.getElementById('player');
  const game = document.getElementById('game');
  const scoreEl = document.getElementById('score');
  const gameOverEl = document.getElementById('gameOver');
  const restartBtn = document.getElementById('restartBtn');

  const jumpSound = document.getElementById('jumpSound');
  const hitSound = document.getElementById('hitSound');
  const scoreSound = document.getElementById('scoreSound');

  let isJumping=false, isCrouching=false, jumpHeight=0, velocity=0, gravity=1;
  let score=0, obstacles=[], airplanes=[], gameSpeed=6, isGameOver=false;

  // Player pixel art
  const head=document.createElement('div'); head.classList.add('head');
  const hair=document.createElement('div'); hair.classList.add('hair');
  const body=document.createElement('div'); body.classList.add('body');
  const armLeft=document.createElement('div'); armLeft.classList.add('arm-left');
  const armRight=document.createElement('div'); armRight.classList.add('arm-right');
  const legLeft=document.createElement('div'); legLeft.classList.add('leg-left');
  const legRight=document.createElement('div'); legRight.classList.add('leg-right');
  head.appendChild(hair); player.append(head,body,armLeft,armRight,legLeft,legRight);

  function getPlayerBox(){ const rect=player.getBoundingClientRect(); return {x:rect.left+2,y:rect.top+5,width:rect.width-4,height:rect.height-5}; }
  function getObstacleBox(obs){ const rect=obs.getBoundingClientRect(); return {x:rect.left,y:rect.top,width:rect.width,height:rect.height}; }
  function checkCollision(r1,r2){ return r1.x<r2.x+r2.width && r1.x+r1.width>r2.x && r1.y<r2.y+r2.height && r1.y+r1.height>r2.y; }

  function jump(){ if(isJumping||isGameOver) return; isJumping=true; velocity=15; jumpSound.play(); }
  function crouch(start){ isCrouching=start; player.style.height=start?'30px':'50px'; }

  function updatePlayer(){
    if(isJumping){ jumpHeight+=velocity; velocity-=gravity; if(jumpHeight<=0){jumpHeight=0;isJumping=false;} player.style.bottom=50+jumpHeight+'px'; }
  }

  function createObstacle(){
    if(isGameOver) return;
    const type=Math.random()<0.7?'spike':'plane';
    if(type==='spike'){
      const obs=document.createElement('div'); obs.classList.add('obstacle');
      obs.style.width=Math.random()>0.5?'20px':'30px';
      obs.style.height=Math.random()>0.5?'20px':'35px';
      obs.style.right='-50px'; game.appendChild(obs); obstacles.push(obs);
    } else {
      const plane=document.createElement('div'); plane.classList.add('airplane');
      plane.style.right='-60px'; plane.style.bottom='90px'; game.appendChild(plane); airplanes.push(plane);
    }
  }

  function spawnParticles(x,y){
    for(let i=0;i<12;i++){
      const p=document.createElement('div'); p.classList.add('particle');
      p.style.left=x+'px'; p.style.top=y+'px'; p.style.background=['orange','red','yellow'][Math.floor(Math.random()*3)];
      game.appendChild(p);
      let dx=(Math.random()-0.5)*6, dy=Math.random()*-6; let life=30;
      const interval=setInterval(()=>{ p.style.left=parseFloat(p.style.left)+dx+'px'; p.style.top=parseFloat(p.style.top)+dy+'px'; dy+=0.3; life--; if(life<=0){ p.remove(); clearInterval(interval); } },16);
    }
  }

  function moveObstacles(){
    obstacles.forEach((obs,i)=>{
      let right=parseInt(obs.style.right)+gameSpeed; obs.style.right=right+'px';
      if(checkCollision(getPlayerBox(),getObstacleBox(obs)) && !isGameOver){
        spawnParticles(player.offsetLeft,player.offsetTop); hitSound.play(); isGameOver=true; gameOverEl.style.display='flex';
      }
      if(right>game.offsetWidth+50){ obs.remove(); obstacles.splice(i,1); if(!isGameOver){ score++; scoreEl.textContent='Score: '+score; scoreSound.play(); if(score%3===0) gameSpeed+=0.5; } }
    });

    airplanes.forEach((plane,i)=>{
      let right=parseInt(plane.style.right)+gameSpeed; plane.style.right=right+'px';
      if(checkCollision(getPlayerBox(),getObstacleBox(plane)) && !isGameOver && !isCrouching){
        spawnParticles(player.offsetLeft,player.offsetTop); hitSound.play(); isGameOver=true; gameOverEl.style.display='flex';
      }
      if(right>game.offsetWidth+50){ plane.remove(); airplanes.splice(i,1); }
    });

    let sway=Math.sin(Date.now()/200)*2; player.style.transform=`translateX(${sway}px)`;
  }

  function gameLoop(){ updatePlayer(); moveObstacles(); if(!isGameOver) requestAnimationFrame(gameLoop); }
  requestAnimationFrame(gameLoop); setInterval(createObstacle,1200);

  document.addEventListener('keydown',e=>{ if(e.code==='Space') jump(); if(e.code==='ShiftLeft') crouch(true); });
  document.addEventListener('keyup',e=>{ if(e.code==='ShiftLeft') crouch(false); });
  restartBtn.addEventListener('click',()=>{ location.reload(); });
}
