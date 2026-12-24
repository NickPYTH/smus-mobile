import { spawn } from 'node:child_process';

const proxy = spawn(process.execPath, ['scripts/web-proxy.mjs'], {
  cwd: process.cwd(),
  stdio: 'inherit',
  shell: false,
});

const expo = spawn('npx', ['expo', 'start', '--web'], {
  cwd: process.cwd(),
  stdio: 'inherit',
  shell: true,
});

const stop = (code) => {
  proxy.kill();
  expo.kill();
  process.exit(code ?? 0);
};

proxy.on('exit', (code) => stop(code ?? 1));
expo.on('exit', (code) => stop(code ?? 0));
process.on('SIGINT', () => stop(0));