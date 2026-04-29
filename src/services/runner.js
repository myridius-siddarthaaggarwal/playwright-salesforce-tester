import path from 'path';
import { spawn } from 'child_process';

import { toId } from './utils.js';

const APP_ROOT = process.cwd();
const CONFIG_PATH = path.join(APP_ROOT, 'playwright.generated.config.ts');

export function runGeneratedTests({ moduleName }) {
  const runId = toId('run');
  const playwrightArgs = ['playwright', 'test', '--config', CONFIG_PATH];

  if (moduleName)
    playwrightArgs.push('--grep', `@module:${moduleName}`);

  const isWindows = process.platform === 'win32';
  const command = isWindows ? 'cmd.exe' : 'npx';
  const args = isWindows
    ? ['/d', '/s', '/c', ['npx', ...playwrightArgs].join(' ')]
    : playwrightArgs;

  const child = spawn(command, args, {
    cwd: APP_ROOT,
    env: process.env,
    shell: false,
  });

  let stdout = '';
  let stderr = '';

  child.stdout.on('data', chunk => {
    stdout += chunk.toString();
  });

  child.stderr.on('data', chunk => {
    stderr += chunk.toString();
  });

  const completion = new Promise(resolve => {
    child.on('close', code => {
      resolve({
        runId,
        code,
        stdout,
        stderr,
        module: moduleName || 'all',
        completedAt: new Date().toISOString(),
      });
    });
  });

  return {
    runId,
    completion,
  };
}
