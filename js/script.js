/* NAVIDAD PARA PADRINO ALEX — reproducción al comenzar y navegación sencilla */
"use strict";

const screens = ["screen-home", "screen-story", "screen-gift", "screen-memories", "screen-letter"];
let currentScreen = 0;
let giftOpened = false;
let musicStarted = false;
let activePhoto = 0;
const $ = (selector) => document.querySelector(selector);
const photoCards = () => Array.from(document.querySelectorAll(".photo-card"));

function goToScreen(index) {
  if (index < 0 || index >= screens.length) return;
  if (index >= 3 && !giftOpened) return;
  currentScreen = index;
  screens.forEach((id,i)=>{
    const screen=document.getElementById(id);
    if(!screen) return;
    screen.classList.toggle("active",i===index);
    screen.setAttribute("aria-hidden",i===index?"false":"true");
  });
  $("#stepIndicator").textContent=`${String(index+1).padStart(2,"0")} / 05`;
  document.querySelectorAll(".progress-dot").forEach((dot,i)=>{
    dot.classList.toggle("current",i===index);
    dot.setAttribute("aria-current",i===index?"step":"false");
  });
}

async function startMusic() {
  if (musicStarted) return;
  const audio=$("#christmasAudio");
  audio.volume=0.62;
  try {
    await audio.play(); // Called directly from the user's first click: browser allows audible playback.
    musicStarted=true;
    document.body.classList.add("music-playing");
  } catch(error) {
    // Browser/device restrictions may still block playback; the next user interaction retries.
    document.body.classList.add("music-blocked");
  }
}

function createSnow() {
  const layer=$("#snow"), fragment=document.createDocumentFragment();
  for(let i=0;i<42;i++){
    const flake=document.createElement("span");
    flake.className="snowflake";
    flake.textContent=Math.random()>.55?"❄":"·";
    flake.style.left=`${Math.random()*100}%`;
    flake.style.fontSize=`${7+Math.random()*12}px`;
    flake.style.animationDuration=`${9+Math.random()*16}s`;
    flake.style.animationDelay=`${-Math.random()*22}s`;
    flake.style.opacity=`${.25+Math.random()*.55}`;
    fragment.appendChild(flake);
  }
  layer.appendChild(fragment);
}

function burstSparkles(x,y,count=56){
  const layer=$("#sparkles"), symbols=["✦","✧","·","❄"];
  for(let i=0;i<count;i++){
    const item=document.createElement("span");
    item.className="sparkle";
    item.textContent=symbols[Math.floor(Math.random()*symbols.length)];
    item.style.left=`${x+(Math.random()-.5)*330}px`;
    item.style.top=`${y+(Math.random()-.5)*200}px`;
    item.style.fontSize=`${10+Math.random()*17}px`;
    item.style.animationDelay=`${Math.random()*280}ms`;
    layer.appendChild(item);
    setTimeout(()=>item.remove(),1800);
  }
}

function openGift(){
  if(giftOpened)return;
  giftOpened=true;
  $("#openGiftButton").classList.add("opened");
  $("#giftInstruction").textContent="¡FELIZ NAVIDAD, PADRINO!";
  burstSparkles(window.innerWidth/2,window.innerHeight/2,72);
  setTimeout(()=>goToScreen(3),850);
}

async function loadLetter(){
  try{
    const response=await fetch("data/mensaje.json",{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo cargar la carta");
    const data=await response.json();
    const box=$("#letterContent");
    box.replaceChildren();
    data.parrafos.forEach((text,index)=>{
      const p=document.createElement("p");
      p.textContent=text;
      if(index===data.parrafos.length-1)p.classList.add("thank-you");
      box.appendChild(p);
    });
  }catch(error){ console.info("Se muestra la carta incluida en HTML."); }
}

function updateLightbox(){
  const cards=photoCards(),card=cards[activePhoto];
  if(!card)return;
  const img=card.querySelector("img"),caption=card.querySelector("span");
  $("#lightboxImage").src=img.getAttribute("src");
  $("#lightboxImage").alt=img.alt;
  $("#lightboxCaption").textContent=caption?.textContent||"RECUERDO";
  $("#lightboxCounter").textContent=`${String(activePhoto+1).padStart(2,"0")} / ${String(cards.length).padStart(2,"0")}`;
  $("#galleryCount").textContent=`${String(activePhoto+1).padStart(2,"0")} — ${String(cards.length).padStart(2,"0")}`;
}
function openLightbox(index){
  const cards=photoCards();if(!cards.length)return;
  activePhoto=(index+cards.length)%cards.length;
  updateLightbox();
  $("#lightbox").hidden=false;
  $("#lightbox").classList.add("visible");
  document.body.classList.add("viewer-open");
  $("#lightboxClose").focus();
}
function closeLightbox(){
  $("#lightbox").hidden=true;
  $("#lightbox").classList.remove("visible");
  $("#lightboxImage").removeAttribute("src");
  document.body.classList.remove("viewer-open");
  photoCards()[activePhoto]?.focus();
}
function movePhoto(delta){
  const count=photoCards().length;if(!count)return;
  activePhoto=(activePhoto+delta+count)%count;updateLightbox();
}

function init(){
  createSnow();
  $("#beginButton").addEventListener("click",async()=>{
    await startMusic();
    goToScreen(1);
  });
  $("#storyNextButton").addEventListener("click",()=>goToScreen(2));
  $("#openGiftButton").addEventListener("click",openGift);
  $("#memoriesNextButton").addEventListener("click",async()=>{
    await loadLetter();goToScreen(4);
  });
  $("#brandHome").addEventListener("click",event=>{
    event.preventDefault();goToScreen(0);
  });
  $("#restartButton")?.addEventListener("click",()=>goToScreen(0));
  document.querySelectorAll(".progress-dot").forEach(dot=>{
    dot.addEventListener("click",()=>goToScreen(Number(dot.dataset.screen)));
  });
  photoCards().forEach((card,index)=>card.addEventListener("click",()=>openLightbox(index)));
  $("#lightboxClose").addEventListener("click",closeLightbox);
  $("#lightboxPrev").addEventListener("click",()=>movePhoto(-1));
  $("#lightboxNext").addEventListener("click",()=>movePhoto(1));
  $("#lightbox").addEventListener("click",event=>{if(event.target.id==="lightbox")closeLightbox();});
  document.addEventListener("keydown",event=>{
    if($("#lightbox").hidden)return;
    if(event.key==="Escape")closeLightbox();
    if(event.key==="ArrowRight")movePhoto(1);
    if(event.key==="ArrowLeft")movePhoto(-1);
  });
  let touchX=0;
  $("#lightbox").addEventListener("touchstart",event=>{touchX=event.changedTouches[0].screenX;},{passive:true});
  $("#lightbox").addEventListener("touchend",event=>{
    const delta=event.changedTouches[0].screenX-touchX;
    if(Math.abs(delta)>45)movePhoto(delta<0?1:-1);
  },{passive:true});
  goToScreen(0);
}
document.addEventListener("DOMContentLoaded",init);
