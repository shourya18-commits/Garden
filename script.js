const colors = ['#ff8da1', '#d8a1ff', '#ffe18d', '#8dd5ff', '#ffb6c1'];
const garden = document.getElementById('garden') || document.body;
const butterflyContainer = document.getElementById('butterflies') || document.body;
const bgm = document.getElementById('bgm');

let autoBloomInterval;
let musicStarted = false;

function plantFlower(x, y) {
  // Isolate the audio so an Acode local file error CANNOT crash the script
  try {
    if (bgm && !musicStarted) {
      let playPromise = bgm.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {}); // Silently ignore Acode audio errors
      }
      musicStarted = true;
    }
  } catch(e) {}

  // Acode fallback for accurate screen height
  const screenHeight = window.innerHeight || document.documentElement.clientHeight;
  let height;
  
  if (y !== undefined && y > 0) {
    height = screenHeight - y - 50; 
    if (height < 50) height = 50; 
  } else {
    height = screenHeight * 0.3 + Math.random() * (screenHeight * 0.55);
  }

  const curve = (Math.random() - 0.5) * 150; 
  const color = colors[Math.floor(Math.random() * colors.length)];
  
  const wrapper = document.createElement('div');
  wrapper.className = 'flower-wrapper sway';
  wrapper.style.left = x + 'px';
  wrapper.style.width = '100px';
  wrapper.style.height = height + 50 + 'px';
  wrapper.style.marginLeft = '-50px';

  wrapper.innerHTML = `
    <svg width="100" height="${height + 50}" viewBox="0 0 100 ${height + 50}" style="overflow: visible;">
      <path d="M 50 ${height + 50} Q ${50 + curve} ${height/2} 50 50" 
            fill="none" stroke="#68a068" stroke-width="3" stroke-linecap="round"/>
      <g transform="translate(50, 50)" style="filter: drop-shadow(0px 0px 8px ${color});">
        <circle cx="-10" cy="-10" r="15" fill="${color}" opacity="0.9"/>
        <circle cx="10" cy="-10" r="15" fill="${color}" opacity="0.9"/>
        <circle cx="-10" cy="10" r="15" fill="${color}" opacity="0.9"/>
        <circle cx="10" cy="10" r="15" fill="${color}" opacity="0.9"/>
        <circle cx="0" cy="0" r="12" fill="#fff" opacity="0.8"/>
      </g>
    </svg>
  `;

  garden.appendChild(wrapper);
  
  if (Math.random() > 0.7) spawnButterfly(x, screenHeight - height - 50);
}

function spawnButterfly(startX, startY) {
  const b = document.createElement('div');
  b.className = 'butterfly';
  b.innerHTML = `<div class="wing left"></div><div class="wing right"></div>`;
  butterflyContainer.appendChild(b);

  let posX = startX;
  let posY = startY;
  let time = Math.random() * 100;

  function animateFly() {
    time += 0.05;
    posX += Math.sin(time) * 2;
    posY -= 1.5 + Math.cos(time) * 1;

    b.style.transform = `translate(${posX}px, ${posY}px)`;

    if (posY < -50 || posX < -50 || posX > window.innerWidth + 50) {
      b.remove();
    } else {
      requestAnimationFrame(animateFly);
    }
  }
  animateFly();
}

// THE ACODE FIX: Use pointerdown instead of click/touchstart
document.body.addEventListener('pointerdown', function(e) {
  if (e.target.tagName === 'BUTTON') return;
  plantFlower(e.clientX, e.clientY);
});

// Fix buttons for Acode
const autoBtn = document.getElementById('autoBtn');
if (autoBtn) {
  autoBtn.addEventListener('pointerdown', function(e) {
    e.stopPropagation(); 
    if (autoBloomInterval) {
      clearInterval(autoBloomInterval);
      autoBloomInterval = null;
      this.innerText = '▶ Auto Bloom';
    } else {
      this.innerText = '⏸ Stop Bloom';
      autoBloomInterval = setInterval(() => {
        plantFlower(Math.random() * window.innerWidth); 
      }, 450);
    }
  });
}

const clearBtn = document.getElementById('clearBtn');
if(clearBtn) {
   clearBtn.addEventListener('pointerdown', function(e) {
      e.stopPropagation();
      garden.innerHTML = '';
      butterflyContainer.innerHTML = '';
   });
}
