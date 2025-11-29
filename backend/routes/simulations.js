const express = require("express");
const router = express.Router();

// ----------------------
// DIFFUSION SIMULATION
// ----------------------

router.post("/run", (req, res) => {
  const p = req.body;

  const nx = p.nx || 60;
  const ny = p.ny || 40;
  const dx = p.dx || 1.0;
  const D = p.D || 1.0;
  const timesteps = p.timesteps || 200;
  const dt = p.dt || 0.1;
  const snapK = p.snapK || 10;

  const sx = p.sx || Math.floor(nx / 2);
  const sy = p.sy || Math.floor(ny / 2);
  const sstr = p.sstr || 1.0;
  const sradius = p.sradius || 2;

  // Create grid arrays
  let A = Array(nx).fill().map(() => new Float32Array(ny));
  let B = Array(nx).fill().map(() => new Float32Array(ny));

  // Initial pollution blob
  for (let i = -sradius; i <= sradius; i++) {
    for (let j = -sradius; j <= sradius; j++) {
      const x = sx + i;
      const y = sy + j;
      if (x >= 0 && x < nx && y >= 0 && y < ny) {
        if (i * i + j * j <= sradius * sradius) {
          A[x][y] += sstr;
        }
      }
    }
  }

  const frames = [];

  // ITERATE THE PDE
  for (let t = 0; t < timesteps; t++) {
    for (let i = 1; i < nx - 1; i++) {
      for (let j = 1; j < ny - 1; j++) {
        const lap =
          (A[i + 1][j] +
            A[i - 1][j] +
            A[i][j + 1] +
            A[i][j - 1] -
            4 * A[i][j]) /
          (dx * dx);

        B[i][j] = A[i][j] + D * dt * lap;
      }
    }

    // Boundary handling
    for (let i = 0; i < nx; i++) {
      B[i][0] = B[i][1];
      B[i][ny - 1] = B[i][ny - 2];
    }
    for (let j = 0; j < ny; j++) {
      B[0][j] = B[1][j];
      B[nx - 1][j] = B[nx - 2][j];
    }

    // Reapply source every timestep
    for (let i = -sradius; i <= sradius; i++) {
      for (let j = -sradius; j <= sradius; j++) {
        const x = sx + i;
        const y = sy + j;
        if (x >= 0 && x < nx && y >= 0 && y < ny) {
          if (i * i + j * j <= sradius * sradius) {
            B[x][y] += sstr * dt;
          }
        }
      }
    }

    // Swap
    let temp = A;
    A = B;
    B = temp;

    // Save frame every snapK steps
    if (t % snapK === 0) {
      const frame = A.map((row) => Array.from(row));
      frames.push(frame);
    }
  }

  return res.json({ success: true, frames });
});

// IMPORTANT: must export router
module.exports = router;