const photos = ['photo1.jpg','photo2.jpg','photo3.jpg','photo4.jpg'];
const messages = [
  'You make my heart smile every day.',
  'With you, simple moments become memories.',
  'I love you more than words can say.',
  'Will you be mine forever?'
];

const heartBtn = document.getElementById('heartBtn');
const overlay = document.getElementById('heartOverlay');
const main = document.getElementById('main');
const card = document.getElementById('card');
const messageEl = document.getElementById('message');
const music = document.getElementById('music');
const finale = document.getElementById('finale');
const heartLayer = document.getElementById('heartLayer');
const credits = document.getElementById('credits');
const finalText = document.getElementById('finalText');

let index = 0;
let autoTimer = null;
let running = false;
let rainInterval = null;
let cardBusy = false;

// flip smoother: rotate to 90deg, swap content, rotate back
function flipTo(i){
  if(cardBusy) return;
  cardBusy = true;
  // start intermediate rotation
  card.classList.add('flipping');
  // after half duration swap image & message, then rotate back
  setTimeout(() => {
    index = (i + photos.length) % photos.length;
    card.style.backgroundImage = `url("${photos[index]}")`;
    messageEl.textContent = messages[index] || '';
    // rotate back
    card.classList.remove('flipping');
    // allow a little time for transition to finish
    setTimeout(()=> { cardBusy = false; }, 620);
  }, 320); // matches half of transition duration for smoothness
}

async function runSequence(){
  if(running) return;
  running = true;
  startHeartRain();
  const duration = 3000; // ms per photo
  for(let i=0;i<photos.length;i++){
    flipTo(i);
    await new Promise(resolve => {
      autoTimer = setTimeout(resolve, duration);
    });
  }
  stopHeartRain();
  // after photos done -> show finale and final text
  document.getElementById('stage').style.display = 'none';
  finale.style.display = 'flex';
  finale.setAttribute('aria-hidden','false');
  finalText.setAttribute('aria-hidden','false');
  credits.style.display = 'block'; // optionally show credits area (empty by default)
  credits.setAttribute('aria-hidden','false');
}

// heart rain: spawn hearts with random colors, sizes and durations
function createHeart(){
  const el = document.createElement('div');
  el.className = 'heart';
  // create heart shape via svg background
  const size = 16 + Math.round(Math.random() * 28);
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  const left = Math.random() * 100;
  el.style.left = `${left}%`;
  // random color
  const colors = ['#ff6b9a','#ffd166','#6bc1ff','#a0ffb3','#e89bff','#ffb3b3'];
  const color = colors[Math.floor(Math.random()*colors.length)];
  // use an inline SVG as background to make it simple and colorable
  const svg = encodeURIComponent(`
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='${color}'>
      <path d='M12 21s-8.5-5.7-10-9.5C-0.2 6.7 3.6 2 7.5 3.2 9 3.8 10 5.2 12 7c2-1.8 3-3.2 4.5-3.8 4-1.2 7.7 3.5 5.5 8.3C20.5 15.3 12 21 12 21z'/>
    </svg>`);
  el.style.backgroundImage = `url("data:image/svg+xml;utf8,${svg}")`;
  el.style.backgroundSize = 'contain';
  el.style.backgroundRepeat = 'no-repeat';
  // random animation duration
  const dur = 3500 + Math.round(Math.random() * 3000);
  el.style.animationDuration = `${dur}ms`;
  heartLayer.appendChild(el);
  // remove after animation
  setTimeout(()=> {
    if(el && el.parentNode) el.parentNode.removeChild(el);
  }, dur + 100);
}

// start and stop rain
function startHeartRain(){
  // clear any existing
  stopHeartRain();
  // spawn frequently
  rainInterval = setInterval(()=> {
    // spawn 1-3 hearts per tick
    const count = 1 + Math.floor(Math.random()*2);
    for(let i=0;i<count;i++) createHeart();
  }, 300);
}

function stopHeartRain(){
  if(rainInterval) {
    clearInterval(rainInterval);
    rainInterval = null;
  }
  // let remaining hearts fade naturally (they are removed after their animation)
}

// Heart click opens the main UI and starts music + sequence
heartBtn.addEventListener('click', async () => {
  overlay.style.display = 'none';
  main.style.display = 'flex';
  main.setAttribute('aria-hidden','false');
  try{
    await music.play();
  }catch(err){
    console.warn('Playback failed:', err);
  }
  runSequence();
});

// When music ends hide the finale gently (or keep it visible)
music.addEventListener('ended', ()=> {
  // fade finale out
  finale.style.transition = 'opacity .8s ease';
  finale.style.opacity = '0';
  setTimeout(()=> {
    finale.style.display = 'none';
    finale.setAttribute('aria-hidden','true');
    credits.style.display = 'none';
    credits.setAttribute('aria-hidden','true');
  }, 900);
});

// Accessibility: allow Enter/Space to activate heart
heartBtn.setAttribute('tabindex','0');
heartBtn.addEventListener('keydown', (e)=>{ if(e.key === ' ' || e.key === 'Enter'){ e.preventDefault(); heartBtn.click(); }});