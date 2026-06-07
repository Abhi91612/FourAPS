/**
 * Frees a TCP port before starting the dev server (Windows-friendly).
 * Usage: node scripts/free-port.js 8081
 */
const { execSync } = require('child_process');

const port = process.argv[2] || '8081';

if (process.platform === 'win32') {
  try {
    const out = execSync(`netstat -ano | findstr :${port}`, { encoding: 'utf8' });
    const pids = new Set();
    for (const line of out.split('\n')) {
      const match = line.trim().match(/LISTENING\s+(\d+)\s*$/i);
      if (match) pids.add(match[1]);
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
        console.log(`Freed port ${port} (PID ${pid})`);
      } catch {
        /* already gone */
      }
    }
    if (pids.size === 0) {
      console.log(`Port ${port} is already free`);
    }
  } catch {
    console.log(`Port ${port} is already free`);
  }
} else {
  try {
    execSync(`npx --yes kill-port ${port}`, { stdio: 'inherit' });
  } catch {
    console.log(`Port ${port} is already free`);
  }
}
