import * as THREE from 'three';
import './style.css';
import { firebaseReady, signInOperator, watchAuth, startPresence, watchPublishedBoard, publishBoard, publishMusicTrack, watchMusicTrack, publishBackground, watchBackground, publishDraw, watchDraw } from './firebase.js';

const app = document.querySelector('#app');

app.innerHTML = `
  <div class="site-shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Sport Dog Squares Live home">
        <span class="brand-mark">SD</span>
        <span><strong>SPORT DOG SQUARES</strong><small>OFFICIAL LIVE DRAWING ROOM</small></span>
      </a>
      <div class="topbar-right"><button class="operator-open" id="operator-open" type="button">OPERATOR LOGIN</button><span class="live-dot"></span><span id="room-status">DRAWING ROOM OPEN</span><span class="top-divider"></span><span class="viewer-count"><span class="eye">◉</span><b id="viewer-count">—</b> WATCHING</span></div>
    </header>

    <main>
      <section class="hero">
        <div class="eyebrow"><span class="eyebrow-line"></span> SPORT DOG SYNDICATE PRESENTS <span class="eyebrow-line"></span></div>
        <h1>SPORT DOG <em>SQUARES</em></h1>
        <p class="hero-copy">One draw. One number. Live for everybody.</p>
      </section>

      <section class="broadcast-grid">
        <div class="machine-panel">
          <div class="panel-heading">
            <div><span class="section-kicker">LIVE DRAWING MACHINE</span><h2>The Ball Chamber</h2></div>
            <span class="status-pill" id="machine-status"><i></i> STANDBY</span>
          </div>
          <div class="machine-stage">
            <div class="stage-glow"></div>
            <div id="machine-canvas" aria-label="Animated 3D lottery ball chamber"></div>
            <div class="machine-base"><span>SPORT DOG SQUARES</span><b>100 BALL DRAW SYSTEM</b></div>
          </div>
          <div class="machine-footer"><span><i class="tiny-live"></i> PUBLIC VIEWING ROOM</span><span>DRAW RESULTS ARE RECORDED</span></div>
        </div>

        <aside class="result-panel">
          <span class="section-kicker">OFFICIAL DRAW RESULT</span>
          <div class="result-screen">
            <span class="result-label">LAST NUMBER DRAWN</span>
            <div class="result-number" id="result-number">— —</div>
            <span class="result-caption" id="result-caption">AWAITING FIRST DRAW</span>
          </div>
          <div class="draw-stats">
            <div><span>NUMBERS DRAWN</span><strong id="drawn-count">0 <small>/ 100</small></strong></div>
            <div><span>DRAWING STATUS</span><strong id="draw-status">STANDBY</strong></div>
          </div>
          <div class="history-block"><div class="history-heading"><span>DRAW HISTORY</span><span id="history-count">0 RESULTS</span></div><div class="history-list" id="history-list"><p class="empty-history">The official results will appear here.</p></div></div>
        </aside>
      </section>


      <section class="board-panel" id="squares-board">
        <div class="board-heading">
          <div><span class="section-kicker">THE OFFICIAL 100-SQUARE BOARD</span><h2>Sport Dog Squares Board</h2><p>One hundred squares. Every assignment visible to the audience.</p></div>
          <div class="board-actions"><span class="board-save-status" id="board-save-status">VIEW MODE</span><button class="board-button" id="board-edit-toggle" type="button">EDIT BOARD</button></div>
        </div>
        <div class="board-meta" id="board-meta"><div><span class="meta-label">TICKET PRICE</span><strong id="ticket-price-display">SET BY OPERATOR</strong></div><div><span class="meta-label">HOW TO PAY / PAYOUTS</span><p id="payment-info-display">Payment and payout details will appear here.</p></div></div>
        <div class="board-toolbar" id="board-toolbar" hidden>
          <label class="board-label" for="board-title-input">BOARD TITLE</label><input id="board-title-input" maxlength="70" value="SPORT DOG SQUARES" />
          <label class="board-label" for="ticket-price-input">TICKET PRICE</label><input id="ticket-price-input" maxlength="24" placeholder="$20 per square" />
          <label class="board-label" for="payment-info-input">HOW TO PAY / PAYOUTS</label><textarea id="payment-info-input" maxlength="500" placeholder="Payment methods, payment instructions, and payout breakdown"></textarea>
          <button class="board-button board-button-muted" id="board-clear" type="button">CLEAR NAMES</button>
          <button class="board-button board-button-muted" id="board-export" type="button">EXPORT CSV</button>
          <label class="board-button board-upload-label" for="board-import">IMPORT CSV</label><input id="board-import" type="file" accept=".csv,text/csv" hidden />
          <span class="board-hint">Tap a square to enter or edit its name. Set the ticket price and payment / payout details here, then publish the board.</span>
        </div>
        <div class="board-wrap">
          <div class="board-grid" id="board-grid" aria-label="Editable 100-square board"></div>
        </div>
        <div class="board-foot"><span><b id="board-filled-count">0</b> / 100 SQUARES ASSIGNED</span><span id="board-title-display">SPORT DOG SQUARES</span></div>
      </section>


      <section class="music-panel" id="music-panel">
        <div class="music-copy"><span class="section-kicker">LIVE BROADCAST AUDIO</span><h2>Music & Atmosphere</h2><p>Enable sound to hear the broadcast soundtrack. Each viewer controls their own volume.</p></div>
        <div class="music-controls">
          <button class="board-button" id="audio-enable" type="button">ENABLE SOUND</button>
          <button class="board-button board-button-muted" id="audio-toggle" type="button" disabled>PLAY</button>
          <label class="volume-control">VOLUME <input id="audio-volume" type="range" min="0" max="1" step="0.05" value="0.65"></label>
          <span class="music-track-label" id="music-track-label">NO TRACK SELECTED</span>
        </div>
        <audio id="broadcast-audio" preload="none" loop></audio>
      </section>
      <section class="operator-panel" id="operator-panel" hidden>
        <div class="operator-panel-heading"><div><span class="section-kicker">PRIVATE CONTROL ROOM</span><h2>Operator Access</h2></div><button class="board-button board-button-muted" id="operator-close" type="button">CLOSE</button></div>
        <form id="operator-login-form" class="operator-login">
          <label>Email address<input id="operator-email" type="email" autocomplete="username" required placeholder="Your operator email"></label>
          <label>Password<input id="operator-password" type="password" autocomplete="current-password" required placeholder="Password"></label>
          <button class="board-button" type="submit" id="operator-login-submit">SIGN IN</button>
          <p id="operator-auth-message" role="status">Private operator account required. Public visitors cannot edit the board.</p>
        </form>
        <div class="operator-tools" id="operator-tools" hidden>
          <div class="operator-tool-title">LIVE DRAW CONTROLS</div>
          <p>Mix the chamber and draw one remaining numbered ball. Numbers cannot repeat.</p>
          <button class="board-button" id="draw-next" type="button">MIX & DRAW NEXT BALL</button>
          <button class="board-button board-button-muted" id="draw-reset" type="button">RESET DRAW (OPERATOR)</button>
          <div class="operator-tool-title">BOARD PUBLISHING</div>
          <p>Make your changes in the board editor, then publish them for every live viewer.</p>
          <button class="board-button" id="board-publish" type="button">PUBLISH BOARD LIVE</button>
          <div class="operator-tool-title">ROOM BACKGROUND</div>
          <label class="operator-url-label">Upload a background picture<input id="background-file" type="file" accept="image/*"></label>
          <button class="board-button board-button-muted" id="background-clear" type="button">REMOVE BACKGROUND</button>
          <p class="operator-note">Images are resized before publishing. Choose a wide image for the best fit behind the machine and board.</p>
          <div class="operator-tool-title">BROADCAST MUSIC</div>
          <label class="operator-url-label">Public MP3 / audio URL<input id="music-url" type="url" placeholder="https://your-host.com/track.mp3"></label>
          <button class="board-button board-button-muted" id="music-set-url" type="button">SET BROADCAST TRACK</button>
          <label class="operator-url-label">Local audio preview<input id="music-file" type="file" accept="audio/*"></label>
          <p class="operator-note">A local file previews only on this device. To broadcast to everyone, use a publicly accessible audio URL. Visitors must enable sound in their browser.</p>
          <button class="board-button board-button-muted" id="operator-signout" type="button">SIGN OUT</button>
        </div>
      </section>
      <section class="notice-bar"><span class="notice-icon">ⓘ</span><p>This is the public viewing room. Official results are published by the authorized drawing operator.</p><span class="secure-label">OFFICIAL RESULTS</span></section>
      <footer><span>SPORT DOG SQUARES LIVE</span><span>POWERED BY FRENCHTERRIERS.COM</span></footer>
    </main>
  </div>
`;

const mount = document.querySelector('#machine-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#100b06');
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 0.2, 8.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 1.25));
const key = new THREE.PointLight(0xffd28a, 38, 18); key.position.set(-3, 4, 5); scene.add(key);
const rim = new THREE.PointLight(0xffb94f, 32, 15); rim.position.set(4, 0, -2); scene.add(rim);
const warm = new THREE.PointLight(0xffe1a6, 16, 10); warm.position.set(0, -3, 3); scene.add(warm);

const chamber = new THREE.Group(); scene.add(chamber);
const glass = new THREE.Mesh(
  new THREE.SphereGeometry(2.25, 64, 48),
  new THREE.MeshPhysicalMaterial({ color: 0xe7d4b4, metalness: 0.08, roughness: 0.08, transmission: 0.88, thickness: 0.25, transparent: true, opacity: 0.23, ior: 1.18, side: THREE.DoubleSide })
);
chamber.add(glass);
const wire = new THREE.Mesh(
  new THREE.SphereGeometry(2.27, 36, 24),
  new THREE.MeshBasicMaterial({ color: 0xd7b77a, wireframe: true, transparent: true, opacity: 0.13 })
);
chamber.add(wire);

const ballColors = [0xf7f3e9,0xe8d5b1,0xfafafa,0xd7b77a,0xeee5d5,0xc6a66b];
const ballByNumber = new Map();
let mixing = false;
let drawnNumbers = [];
let drawBusy = false;
const balls = [];
const ballGeo = new THREE.SphereGeometry(0.155, 28, 22);
const numberCanvas = document.createElement('canvas');
numberCanvas.width = 128; numberCanvas.height = 128;
const nctx = numberCanvas.getContext('2d');
function makeNumberTexture(number, color) {
  const canvas = document.createElement('canvas'); canvas.width = 128; canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(64,64,61,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = '#111923'; ctx.font = 'bold 48px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(number),64,67);
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}
for (let i=1;i<=100;i++) {
  const material = new THREE.MeshStandardMaterial({ color: ballColors[(i-1)%ballColors.length], roughness: 0.3, metalness: 0.04 });
  const ball = new THREE.Mesh(ballGeo, material);
  const u = Math.random()*Math.PI*2, v = Math.acos(2*Math.random()-1), r = 1.7*Math.cbrt(Math.random());
  ball.position.set(r*Math.sin(v)*Math.cos(u),r*Math.sin(v)*Math.sin(u),r*Math.cos(v));
  ball.userData.velocity = new THREE.Vector3((Math.random()-.5)*.018,(Math.random()-.5)*.018,(Math.random()-.5)*.018);
  const label = new THREE.Mesh(new THREE.CircleGeometry(0.082,24),new THREE.MeshBasicMaterial({map:makeNumberTexture(i,ballColors[(i-1)%ballColors.length]), transparent:true}));
  label.position.z = 0.149; ball.add(label); ball.userData.number = i; ballByNumber.set(i,ball); balls.push(ball); chamber.add(ball);
}
const ringMat = new THREE.MeshStandardMaterial({color:0xb18a4d,metalness:.82,roughness:.25});
for (const y of [-2.22,2.22]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62,0.12,16,64),ringMat);
  ring.rotation.x = Math.PI/2; ring.position.y = y; chamber.add(ring);
}
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.52,.66,.58,48),ringMat); neck.position.y=-2.35; chamber.add(neck);
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.48,.55,64),new THREE.MeshStandardMaterial({color:0x3b2a15,metalness:.72,roughness:.32})); pedestal.position.y=-2.75; chamber.add(pedestal);
const pedestalEdge = new THREE.Mesh(new THREE.TorusGeometry(1.35,.035,12,64),new THREE.MeshBasicMaterial({color:0xe4b96c})); pedestalEdge.rotation.x=Math.PI/2; pedestalEdge.position.y=-2.52; chamber.add(pedestalEdge);

function resize() {
  const w = mount.clientWidth, h = mount.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(mount); resize();
let active = true;
let mixUntil = 0;
function animate() {
  requestAnimationFrame(animate);
  const t = performance.now()*.001;
  const isMixing = performance.now() < mixUntil;
  chamber.rotation.y += isMixing ? .065 : (Math.sin(t*.22)*.0009 + Math.sin(t*.08)*.0005);
  chamber.rotation.x = Math.sin(t*.18)*.045;
  balls.forEach((b,i)=>{
    const v=b.userData.velocity;
    b.position.add(v);
    if (b.position.length()>1.82) { b.position.setLength(1.78); v.multiplyScalar(-1); }
    const turbulence = isMixing ? .008 : .0007;
    v.x += (Math.random()-.5)*turbulence; v.y += (Math.random()-.5)*turbulence; v.z += (Math.random()-.5)*turbulence;
    v.clampLength(0,isMixing ? .075 : .025);
    b.rotation.x+=.004+(i%3)*.001; b.rotation.y+=.006;
  });
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',resize);

const broadcastGrid = document.querySelector('.broadcast-grid');
broadcastGrid.appendChild(document.querySelector('#squares-board'));

const boardGrid = document.querySelector('#board-grid');
const boardTitleInput = document.querySelector('#board-title-input');
const boardTitleDisplay = document.querySelector('#board-title-display');
const boardEditToggle = document.querySelector('#board-edit-toggle');
const boardToolbar = document.querySelector('#board-toolbar');
const boardSaveStatus = document.querySelector('#board-save-status');
const boardStorageKey = 'sport-dog-squares-board-draft-v1';
let operatorSignedIn = false;
let publishedBoard = false;
let boardEditing = false;
let boardData = { title: 'SPORT DOG SQUARES', names: Array(100).fill(''), ticketPrice: '', paymentInfo: '' };
try {
  const savedBoard = JSON.parse(localStorage.getItem(boardStorageKey) || 'null');
  if (savedBoard && Array.isArray(savedBoard.names) && savedBoard.names.length === 100) {
    boardData = { title: String(savedBoard.title || boardData.title), names: savedBoard.names.map(v => String(v || '').slice(0,48)), ticketPrice: String(savedBoard.ticketPrice || ''), paymentInfo: String(savedBoard.paymentInfo || '') };
  }
} catch {}
function renderBoard() {
  boardGrid.innerHTML = '';
  boardData.names.forEach((name, index) => {
    const cell = document.createElement('div');
    cell.className = 'square-cell' + (name ? ' is-assigned' : '');
    cell.dataset.index = String(index);
    const number = document.createElement('span'); number.className = 'square-number'; number.textContent = String(index + 1).padStart(2,'0');
    const value = document.createElement('span'); value.className = 'square-name'; value.textContent = name || (boardEditing ? '＋ ADD NAME' : 'OPEN');
    cell.append(number, value);
    if (boardEditing) {
      cell.tabIndex = 0; cell.setAttribute('role','button'); cell.setAttribute('aria-label', 'Edit square ' + (index + 1));
      cell.addEventListener('click', () => editSquare(index));
      cell.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); editSquare(index); } });
    }
    boardGrid.appendChild(cell);
  });
  const filled = boardData.names.filter(v => v.trim()).length;
  document.querySelector('#board-filled-count').textContent = String(filled);
  boardTitleDisplay.textContent = boardData.title;
  boardTitleInput.value = boardData.title;
  document.querySelector('#ticket-price-input').value = boardData.ticketPrice;
  document.querySelector('#payment-info-input').value = boardData.paymentInfo;
  document.querySelector('#ticket-price-display').textContent = boardData.ticketPrice || 'SET BY OPERATOR';
  document.querySelector('#payment-info-display').textContent = boardData.paymentInfo || 'Payment and payout details will appear here.';
  boardGrid.classList.toggle('is-editing', boardEditing);
  boardToolbar.hidden = !boardEditing;
  boardEditToggle.textContent = boardEditing ? 'DONE EDITING' : 'EDIT BOARD';
  boardEditToggle.hidden = !operatorSignedIn;
  boardSaveStatus.textContent = boardEditing ? 'EDIT MODE' : 'VIEW MODE';
}
function editSquare(index) {
  const next = window.prompt('Name or entry for square ' + (index + 1) + ':', boardData.names[index] || '');
  if (next === null) return;
  boardData.names[index] = next.trim().slice(0,48);
  persistBoard();
  renderBoard();
}
function persistBoard() {
  try {
    localStorage.setItem(boardStorageKey, JSON.stringify(boardData));
    boardSaveStatus.textContent = 'DRAFT SAVED';
  } catch { boardSaveStatus.textContent = 'SAVE UNAVAILABLE'; }
}
boardEditToggle.addEventListener('click', () => { if (!operatorSignedIn) return; boardEditing = !boardEditing; renderBoard(); });
boardTitleInput.addEventListener('input', () => { boardData.title = boardTitleInput.value.trim().slice(0,70) || 'SPORT DOG SQUARES'; boardTitleDisplay.textContent = boardData.title; persistBoard(); });
document.querySelector('#ticket-price-input').addEventListener('input', e => { boardData.ticketPrice = e.target.value.slice(0,24); document.querySelector('#ticket-price-display').textContent = boardData.ticketPrice || 'SET BY OPERATOR'; persistBoard(); });
document.querySelector('#payment-info-input').addEventListener('input', e => { boardData.paymentInfo = e.target.value.slice(0,500); document.querySelector('#payment-info-display').textContent = boardData.paymentInfo || 'Payment and payout details will appear here.'; persistBoard(); });
document.querySelector('#board-clear').addEventListener('click', () => {
  if (!window.confirm('Clear all 100 square names?')) return;
  boardData.names = Array(100).fill(''); persistBoard(); renderBoard();
});
document.querySelector('#board-export').addEventListener('click', () => {
  const rows = [['Square','Name'], ...boardData.names.map((name,i)=>[i+1,name])];
  const csv = rows.map(row => row.map(v => '"' + String(v).replaceAll('"','""') + '"').join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  const a = document.createElement('a'); a.href=url; a.download='sport-dog-squares-board.csv'; a.click(); URL.revokeObjectURL(url);
});
document.querySelector('#board-import').addEventListener('change', async event => {
  const file = event.target.files?.[0]; if (!file) return;
  const text = await file.text();
  const rows = text.split(/\r?\n/).slice(1).filter(Boolean);
  const imported = Array(100).fill('');
  rows.forEach(line => {
    const match = line.match(/^\s*"?([0-9]{1,3})"?\s*,\s*"?((?:[^"]|"")*)"?\s*$/);
    if (match) { const n=Number(match[1]); if(n>=1 && n<=100) imported[n-1]=match[2].replaceAll('""','"').slice(0,48); }
  });
  boardData.names = imported; persistBoard(); renderBoard(); event.target.value='';
});
renderBoard();

const operatorPanel = document.querySelector('#operator-panel');
const operatorTools = document.querySelector('#operator-tools');
const authMessage = document.querySelector('#operator-auth-message');
document.querySelector('#operator-open').addEventListener('click', () => { operatorPanel.hidden = !operatorPanel.hidden; });
document.querySelector('#operator-close').addEventListener('click', () => { operatorPanel.hidden = true; });
function setOperator(user) {
  operatorSignedIn = Boolean(user && user.email);
  operatorTools.hidden = !operatorSignedIn;
  document.querySelector('#operator-login-form').hidden = operatorSignedIn;
  authMessage.textContent = operatorSignedIn ? 'Signed in as ' + user.email : (firebaseReady ? 'Sign in with your private operator account.' : 'Firebase project settings are not connected yet. Configure the project keys to enable secure sign-in.');
  if (!operatorSignedIn) { boardEditing = false; renderBoard(); }
  else { renderBoard(); }
}
watchAuth(setOperator);
document.querySelector('#operator-login-form').addEventListener('submit', async event => {
  event.preventDefault();
  const button = document.querySelector('#operator-login-submit');
  button.disabled = true; authMessage.textContent = 'Signing in…';
  try {
    await signInOperator(document.querySelector('#operator-email').value.trim(), document.querySelector('#operator-password').value);
    authMessage.textContent = 'Signed in. Private controls unlocked.';
  } catch (error) { authMessage.textContent = error.message || 'Sign-in failed. Check your credentials and Firebase setup.'; }
  finally { button.disabled = false; }
});
document.querySelector('#operator-signout').addEventListener('click', async () => {
  const { signOutOperator } = await import('./firebase.js');
  await signOutOperator();
});
document.querySelector('#board-publish').addEventListener('click', async () => {
  const button = document.querySelector('#board-publish'); button.disabled = true;
  try {
    await publishBoard(boardData);
    document.querySelector('#board-save-status').textContent = 'PUBLISHED LIVE';
  } catch (error) { document.querySelector('#board-save-status').textContent = error.message || 'PUBLISH FAILED'; }
  finally { button.disabled = false; }
});
watchPublishedBoard(data => {
  if (!data || !Array.isArray(data.names) || data.names.length !== 100) return;
  publishedBoard = true;
  if (!boardEditing) {
    boardData = { title: String(data.title || 'SPORT DOG SQUARES'), names: data.names.map(v => String(v || '').slice(0,48)), ticketPrice: String(data.ticketPrice || ''), paymentInfo: String(data.paymentInfo || '') };
    renderBoard();
    boardSaveStatus.textContent = 'LIVE BOARD';
  }
});
startPresence(count => { document.querySelector('#viewer-count').textContent = String(count); });

function renderDraw(data) {
  if (!data) return;
  drawnNumbers = Array.isArray(data.numbers) ? data.numbers.map(Number).filter(n => n >= 1 && n <= 100) : [];
  const last = drawnNumbers[drawnNumbers.length - 1];
  document.querySelector('#drawn-count').innerHTML = drawnNumbers.length + ' <small>/ 100</small>';
  document.querySelector('#draw-status').textContent = drawnNumbers.length >= 100 ? 'COMPLETE' : (drawnNumbers.length ? 'IN PROGRESS' : 'STANDBY');
  document.querySelector('#result-number').textContent = last ? String(last).padStart(2,'0') : '— —';
  document.querySelector('#result-caption').textContent = last ? 'OFFICIAL NUMBER DRAWN' : 'AWAITING FIRST DRAW';
  document.querySelector('#history-count').textContent = drawnNumbers.length + ' RESULTS';
  const history = document.querySelector('#history-list'); history.innerHTML = '';
  if (!drawnNumbers.length) history.innerHTML = '<p class="empty-history">The official results will appear here.</p>';
  drawnNumbers.slice().reverse().forEach(n => { const el=document.createElement('span'); el.className='history-ball'; el.textContent=String(n).padStart(2,'0'); history.appendChild(el); });
  balls.forEach(ball => { const n=ball.userData.number; const isLast=n===last; ball.visible = !drawnNumbers.includes(n) || isLast; if(isLast){ ball.position.set(0,-1.55,1.85); ball.scale.setScalar(1.65); } else { ball.scale.setScalar(1); } });
}
watchDraw(renderDraw);
document.querySelector('#draw-next').addEventListener('click', async () => {
  if (!operatorSignedIn || drawBusy) return;
  const remaining = Array.from({length:100},(_,i)=>i+1).filter(n=>!drawnNumbers.includes(n));
  if (!remaining.length) return;
  drawBusy = true; const button=document.querySelector('#draw-next'); button.disabled=true;
  document.querySelector('#machine-status').innerHTML='<i></i> MIXING';
  document.querySelector('#draw-status').textContent='MIXING';
  mixUntil = performance.now() + 2600;
  balls.forEach(ball => { if (ball.visible) { const v=ball.userData.velocity; v.set((Math.random()-.5)*.07,(Math.random()-.5)*.07,(Math.random()-.5)*.07); } });
  await new Promise(resolve=>setTimeout(resolve,2700));
  const random = new Uint32Array(1); const limit = Math.floor(0x100000000 / remaining.length) * remaining.length;
  let value; do { crypto.getRandomValues(random); value=random[0]; } while (value >= limit);
  const number = remaining[value % remaining.length];
  const ball = ballByNumber.get(number);
  if (ball) { ball.visible=true; ball.position.set(0,-1.55,1.85); ball.scale.setScalar(1.65); }
  const nextNumbers = [...drawnNumbers,number];
  try { await publishDraw(nextNumbers); renderDraw({numbers:nextNumbers}); document.querySelector('#machine-status').innerHTML='<i></i> DRAW COMPLETE'; }
  catch(error) { document.querySelector('#draw-status').textContent='NOT PUBLISHED'; document.querySelector('#machine-status').innerHTML='<i></i> OFFLINE'; authMessage.textContent=error.message; }
  finally { drawBusy=false; button.disabled=false; }
});
document.querySelector('#draw-reset').addEventListener('click', async () => {
  if (!operatorSignedIn || !window.confirm('Reset the drawing and return all 100 balls to the chamber?')) return;
  try { await publishDraw([]); balls.forEach(ball=>{ball.visible=true;ball.scale.setScalar(1);}); renderDraw({numbers:[]}); document.querySelector('#machine-status').innerHTML='<i></i> STANDBY'; }
  catch(error) { authMessage.textContent=error.message; }
});
watchBackground(data => { const shell=document.querySelector('.site-shell'); if (data?.image) { shell.style.backgroundImage='linear-gradient(rgba(8,6,3,.76),rgba(8,6,3,.84)),url("'+data.image+'")'; shell.style.backgroundSize='cover'; shell.style.backgroundPosition='center'; shell.style.backgroundAttachment='fixed'; } else { shell.style.backgroundImage=''; shell.style.backgroundAttachment=''; } });
document.querySelector('#background-file').addEventListener('change', async e => {
  const file=e.target.files?.[0]; if(!file) return;
  if(!file.type.startsWith('image/')) { authMessage.textContent='Choose an image file.'; return; }
  const img=new Image(); const localUrl=URL.createObjectURL(file);
  try { await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=localUrl;});
    const scale=Math.min(1,1600/img.width,1000/img.height); const canvas=document.createElement('canvas'); canvas.width=Math.round(img.width*scale); canvas.height=Math.round(img.height*scale);
    canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height); let image=canvas.toDataURL('image/jpeg',.78);
    if(image.length>900000) image=canvas.toDataURL('image/jpeg',.58);
    await publishBackground(image); authMessage.textContent='Background published for all viewers.';
  } catch(error) { authMessage.textContent=error.message || 'Background upload failed.'; }
  finally { URL.revokeObjectURL(localUrl); e.target.value=''; }
});
document.querySelector('#background-clear').addEventListener('click', async () => { try { await publishBackground(''); authMessage.textContent='Background removed.'; } catch(error) { authMessage.textContent=error.message; } });
const audio = document.querySelector('#broadcast-audio');
const audioEnable = document.querySelector('#audio-enable');
const audioToggle = document.querySelector('#audio-toggle');
const audioVolume = document.querySelector('#audio-volume');
const trackLabel = document.querySelector('#music-track-label');
let localAudioUrl = null;
let broadcastTrackUrl = '';
audio.volume = Number(audioVolume.value);
audioEnable.addEventListener('click', async () => {
  audioEnable.textContent = 'SOUND ENABLED'; audioToggle.disabled = !audio.src;
  if (audio.src) { try { await audio.play(); audioToggle.textContent = 'PAUSE'; } catch { audioToggle.textContent = 'PLAY'; } }
});
audioToggle.addEventListener('click', async () => {
  if (audio.paused) { try { await audio.play(); audioToggle.textContent = 'PAUSE'; } catch { trackLabel.textContent = 'TAP ENABLE SOUND FIRST'; } }
  else { audio.pause(); audioToggle.textContent = 'PLAY'; }
});
audioVolume.addEventListener('input', () => { audio.volume = Number(audioVolume.value); });
document.querySelector('#music-set-url').addEventListener('click', () => {
  const url = document.querySelector('#music-url').value.trim();
  if (!/^https:\/\//i.test(url)) { trackLabel.textContent = 'ENTER A PUBLIC HTTPS AUDIO URL'; return; }
  broadcastTrackUrl = url; audio.src = url; audio.load(); trackLabel.textContent = 'SENDING TRACK TO LIVE ROOM…';
  audioToggle.disabled = false;
  publishMusicTrack(url).then(() => { trackLabel.textContent = 'BROADCAST TRACK PUBLISHED'; }).catch(error => { trackLabel.textContent = error.message || 'TRACK PUBLISH FAILED'; });
});
document.querySelector('#music-file').addEventListener('change', event => {
  const file = event.target.files?.[0]; if (!file) return;
  if (localAudioUrl) URL.revokeObjectURL(localAudioUrl);
  localAudioUrl = URL.createObjectURL(file); audio.src = localAudioUrl; audio.load();
  trackLabel.textContent = 'LOCAL PREVIEW: ' + file.name;
  audioToggle.disabled = false;
});

watchMusicTrack(data => {
  if (!data?.url || data.url === broadcastTrackUrl) return;
  broadcastTrackUrl = data.url;
  audio.src = data.url; audio.load(); audioToggle.disabled = false;
  trackLabel.textContent = 'LIVE BROADCAST TRACK READY';
});
