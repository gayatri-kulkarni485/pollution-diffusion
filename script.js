// =======================
// Pollution Diffusion Simulation
// =======================

// Get canvas and context
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Fixed canvas size
canvas.width = 800;
canvas.height = 500;

// =======================
// Controls
// =======================
const nxInput = document.getElementById('nx');
const nyInput = document.getElementById('ny');
const DInput = document.getElementById('D');
const dxInput = document.getElementById('dx');
const dtInput = document.getElementById('dt');
const timestepsInput = document.getElementById('timesteps');
const sxInput = document.getElementById('sx');
const syInput = document.getElementById('sy');
const sstrInput = document.getElementById('sstr');
const sradiusInput = document.getElementById('sradius');
const snapKInput = document.getElementById('snapK');

const runBtn = document.getElementById('runBtn');
const playPauseBtn = document.getElementById('playPause');
const stepBackBtn = document.getElementById('stepBack');
const stepForwardBtn = document.getElementById('stepForward');
const curStepEl = document.getElementById('curStep');
const totStepEl = document.getElementById('totStep');

// =======================
// Simulation state
// =======================
let pollution = [];
let snapshots = [];
let curStep = 0;
let totalSteps = 0;
let isPlaying = true;

// =======================
// Initialize grid
// =======================
function initGrid() {
  const nx = parseInt(nxInput.value);
  const ny = parseInt(nyInput.value);

  pollution = [];
  for (let i = 0; i < nx; i++) {
    pollution[i] = [];
    for (let j = 0; j < ny; j++) {
      pollution[i][j] = 0;
    }
  }

  // Add source
  const sx = parseInt(sxInput.value);
  const sy = parseInt(syInput.value);
  const sstr = parseFloat(sstrInput.value);
  const sradius = parseInt(sradiusInput.value);

  for (let i = sx - sradius; i <= sx + sradius; i++) {
    for (let j = sy - sradius; j <= sy + sradius; j++) {
      if (i >= 0 && i < nx && j >= 0 && j < ny) {
        pollution[i][j] = sstr * 10; // stronger initial color
      }
    }
  }
}

// =======================
// Diffusion step
// =======================
function diffuse() {
  const nx = pollution.length;
  const ny = pollution[0].length;
  const newPollution = pollution.map(row => [...row]);
  const D = parseFloat(DInput.value);
  const dt = parseFloat(dtInput.value);
  const dx = parseFloat(dxInput.value);

  for (let i = 1; i < nx - 1; i++) {
    for (let j = 1; j < ny - 1; j++) {
      newPollution[i][j] =
        pollution[i][j] +
        (D * dt / (dx * dx)) *
        (pollution[i-1][j] + pollution[i+1][j] + pollution[i][j-1] + pollution[i][j+1] - 4 * pollution[i][j]);
    }
  }

  pollution = newPollution;
}

// =======================
// Draw grid
// =======================
function draw() {
  const nx = pollution.length;
  const ny = pollution[0].length;
  const cellWidth = canvas.width / nx;
  const cellHeight = canvas.height / ny;

  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const value = Math.min(pollution[i][j] * 5, 255); // scale for visibility
      ctx.fillStyle = `rgb(${value},0,0)`;
      ctx.fillRect(i * cellWidth, j * cellHeight, cellWidth, cellHeight);
    }
  }
}

// =======================
// Snapshot and animation
// =======================
function runSimulation() {
  initGrid();
  snapshots = [];
  const totalTimeSteps = parseInt(timestepsInput.value);
  const snapK = parseInt(snapKInput.value);

  for (let t = 0; t < totalTimeSteps; t++) {
    diffuse();
    if (t % snapK === 0) {
      snapshots.push(pollution.map(row => [...row]));
    }
  }

  curStep = 0;
  totalSteps = snapshots.length;
  totStepEl.textContent = totalSteps;
  updateCanvas();
}

function updateCanvas() {
  if (snapshots[curStep]) {
    pollution = snapshots[curStep].map(row => [...row]);
    draw();
    curStepEl.textContent = curStep + 1;
  }
}

// =======================
// Animation loop
// =======================
function animateLoop() {
  if (isPlaying) {
    if (curStep < totalSteps - 1) {
      curStep++;
      updateCanvas();
    }
  }
  requestAnimationFrame(animateLoop);
}

// =======================
// Event listeners
// =======================
runBtn.addEventListener('click', () => {
  runSimulation();
});

playPauseBtn.addEventListener('click', () => {
  isPlaying = !isPlaying;
  playPauseBtn.textContent = isPlaying ? 'Pause' : 'Play';
});

stepBackBtn.addEventListener('click', () => {
  if (curStep > 0) {
    curStep--;
    updateCanvas();
  }
});

stepForwardBtn.addEventListener('click', () => {
  if (curStep < totalSteps - 1) {
    curStep++;
    updateCanvas();
  }
});

// =======================
// Start animation
// =======================
animateLoop();