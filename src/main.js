import * as THREE from 'three';
import './style.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <div class="site-shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Sport Dog Squares Live home">
        <span class="brand-mark">SD</span>
        <span><strong>SPORT DOG SQUARES</strong><small>OFFICIAL LIVE DRAWING ROOM</small></span>
      </a>
      <div class="topbar-right"><span class="live-dot"></span><span id="room-status">DRAWING ROOM OPEN</span><span class="top-divider"></span><span class="viewer-count"><span class="eye">◉</span><b id="viewer-count">—</b> WATCHING</span></div>
    </header>

    <main>
      <section class="hero">
        <div class="eyebrow"><span class="eyebrow-line"></span> THE OFFICIAL DRAWING ROOM <span class="eyebrow-line"></span></div>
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
        <div class="board-toolbar" id="board-toolbar" hidden>
          <label class="board-label" for="board-title-input">BOARD TITLE</label><input id="board-title-input" maxlength="70" value="SPORT DOG SQUARES" />
          <button class="board-button board-button-muted" id="board-clear" type="button">CLEAR NAMES</button>
          <button class="board-button board-button-muted" id="board-export" type="button">EXPORT CSV</button>
          <label class="board-button board-upload-label" for="board-import">IMPORT CSV</label><input id="board-import" type="file" accept=".csv,text/csv" hidden />
          <span class="board-hint">Tap a square to enter or edit its name. Changes save as a local draft in this browser.</span>
        </div>
        <div class="board-wrap">
          <div class="board-grid" id="board-grid" aria-label="Editable 100-square board"></div>
        </div>
        <div class="board-foot"><span><b id="board-filled-count">0</b> / 100 SQUARES ASSIGNED</span><span id="board-title-display">SPORT DOG SQUARES</span></div>
      </section>
\n      <section class="notice-bar"><span class="notice-icon">ⓘ</span><p>This is the public viewing room. Official results are published by the authorized drawing operator.</p><span class="secure-label">OFFICIAL RESULTS</span></section>
      <footer><span>SPORT DOG SQUARES LIVE</span><span>POWERED BY FRENCHTERRIERS.COM</span></footer>
    </main>
  </div>
`;

const mount = document.querySelector('#machine-canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b111a');
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(0, 0.2, 8.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xffffff, 1.25));
const key = new THREE.PointLight(0x9bc8ff, 34, 18); key.position.set(-3, 4, 5); scene.add(key);
const rim = new THREE.PointLight(0x2c83ff, 28, 15); rim.position.set(4, 0, -2); scene.add(rim);
const warm = new THREE.PointLight(0xffb65c, 9, 10); warm.position.set(0, -3, 3); scene.add(warm);

const chamber = new THREE.Group(); scene.add(chamber);
const glass = new THREE.Mesh(
  new THREE.SphereGeometry(2.25, 64, 48),
  new THREE.MeshPhysicalMaterial({ color: 0x9ec8e8, metalness: 0.08, roughness: 0.08, transmission: 0.88, thickness: 0.25, transparent: true, opacity: 0.23, ior: 1.18, side: THREE.DoubleSide })
);
chamber.add(glass);
const wire = new THREE.Mesh(
  new THREE.SphereGeometry(2.27, 36, 24),
  new THREE.MeshBasicMaterial({ color: 0x8cbbe5, wireframe: true, transparent: true, opacity: 0.13 })
);
chamber.add(wire);

const ballColors = [0xe8f0f8,0xe5b94e,0x3e8bdc,0xd85c53,0x5dbb89,0xb08add];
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
  label.position.z = 0.149; ball.add(label); balls.push(ball); chamber.add(ball);
}
const ringMat = new THREE.MeshStandardMaterial({color:0x637b91,metalness:.82,roughness:.25});
for (const y of [-2.22,2.22]) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62,0.12,16,64),ringMat);
  ring.rotation.x = Math.PI/2; ring.position.y = y; chamber.add(ring);
}
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.52,.66,.58,48),ringMat); neck.position.y=-2.35; chamber.add(neck);
const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.48,.55,64),new THREE.MeshStandardMaterial({color:0x172332,metalness:.72,roughness:.32})); pedestal.position.y=-2.75; chamber.add(pedestal);
const pedestalEdge = new THREE.Mesh(new THREE.TorusGeometry(1.35,.035,12,64),new THREE.MeshBasicMaterial({color:0x6ca8dc})); pedestalEdge.rotation.x=Math.PI/2; pedestalEdge.position.y=-2.52; chamber.add(pedestalEdge);

function resize() {
  const w = mount.clientWidth, h = mount.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(mount); resize();
let active = true;
function animate() {
  requestAnimationFrame(animate);
  const t = performance.now()*.001;
  chamber.rotation.y = Math.sin(t*.22)*.12 + Math.sin(t*.08)*.08;
  chamber.rotation.x = Math.sin(t*.18)*.045;
  balls.forEach((b,i)=>{
    const v=b.userData.velocity;
    b.position.add(v);
    if (b.position.length()>1.82) { b.position.setLength(1.78); v.multiplyScalar(-1); }
    v.x += (Math.random()-.5)*.0007; v.y += (Math.random()-.5)*.0007; v.z += (Math.random()-.5)*.0007;
    v.clampLength(0,.025);
    b.rotation.x+=.004+(i%3)*.001; b.rotation.y+=.006;
  });
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',resize);
\n
const boardGrid = document.querySelector('#board-grid');
const boardTitleInput = document.querySelector('#board-title-input');
const boardTitleDisplay = document.querySelector('#board-title-display');
const boardEditToggle = document.querySelector('#board-edit-toggle');
const boardToolbar = document.querySelector('#board-toolbar');
const boardSaveStatus = document.querySelector('#board-save-status');
const boardStorageKey = 'sport-dog-squares-board-draft-v1';
let boardEditing = false;
let boardData = { title: 'SPORT DOG SQUARES', names: Array(100).fill('') };
try {
  const savedBoard = JSON.parse(localStorage.getItem(boardStorageKey) || 'null');
  if (savedBoard && Array.isArray(savedBoard.names) && savedBoard.names.length === 100) {
    boardData = { title: String(savedBoard.title || boardData.title), names: savedBoard.names.map(v => String(v || '').slice(0,48)) };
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
  boardGrid.classList.toggle('is-editing', boardEditing);
  boardToolbar.hidden = !boardEditing;
  boardEditToggle.textContent = boardEditing ? 'DONE EDITING' : 'EDIT BOARD';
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
boardEditToggle.addEventListener('click', () => { boardEditing = !boardEditing; renderBoard(); });
boardTitleInput.addEventListener('input', () => { boardData.title = boardTitleInput.value.trim().slice(0,70) || 'SPORT DOG SQUARES'; boardTitleDisplay.textContent = boardData.title; persistBoard(); });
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
