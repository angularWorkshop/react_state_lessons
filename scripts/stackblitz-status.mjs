import { spawn } from 'node:child_process';
import { readdirSync, readFileSync, watch } from 'node:fs';
import process from 'node:process';

const COLORS = {
  reset: '\x1b[0m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
};

// Everything under these directories is watched, including files and folders created later.
const WATCH_ROOTS = ['src', 'tests'];
const WATCH_FILES = ['package.json', 'tsconfig.json', 'tsconfig.app.json', 'vite.config.ts'];
const IGNORED_NAMES = new Set(['node_modules', 'dist', 'coverage', '__snapshots__']);

// Wait for a save to settle before running the checks.
const SETTLE_MS = 200;
// fs.watch is only a fast path: file events may be missing in StackBlitz, the poll always works.
const POLL_MS = 2000;

const NODE_RUNTIME = process.execPath;

let runNumber = 0;
let isRunning = false;
let rerunRequested = false;
let debounceTimer = null;
let scanTimer = null;
let snapshot = new Map();
const watchers = new Map();

function colorize(color, text) {
  return `${COLORS[color]}${text}${COLORS.reset}`;
}

function printDivider() {
  console.log(colorize('dim', '------------------------------------------------------------'));
}

function printHeading(text, color) {
  printDivider();
  console.log(colorize(color, text));
  printDivider();
}

function runCommand(label, command, args) {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      env: {
        ...process.env,
        FORCE_COLOR: '1',
      },
    });

    let output = '';

    child.stdout.on('data', (chunk) => {
      output += chunk.toString();
    });

    child.stderr.on('data', (chunk) => {
      output += chunk.toString();
    });

    child.on('error', (error) => {
      resolve({ code: 1, label, output: String(error) });
    });

    child.on('close', (code) => {
      resolve({
        code: code ?? 1,
        label,
        output: output.trim(),
      });
    });
  });
}

async function executeChecks(reason) {
  if (isRunning) {
    rerunRequested = true;
    return;
  }

  isRunning = true;
  runNumber += 1;

  printHeading(`Checking exercise status (#${runNumber})`, 'cyan');
  console.log(colorize('dim', `Reason: ${reason}`));

  const typecheck = await runCommand('TypeScript', NODE_RUNTIME, [
    './node_modules/typescript/bin/tsc',
    '-p',
    'tsconfig.app.json',
    '--noEmit',
    '--pretty',
    'true',
  ]);
  const tests = await runCommand('Vitest', NODE_RUNTIME, [
    './node_modules/vitest/vitest.mjs',
    'run',
    '--reporter=basic',
  ]);

  if (typecheck.code !== 0) {
    printHeading('TYPE ERRORS', 'red');
    console.log(typecheck.output || colorize('red', 'TypeScript failed without output.'));
  } else {
    console.log(colorize('green', 'TypeScript: OK'));
  }

  if (tests.code !== 0) {
    printHeading('TEST FAILURES', 'red');
    console.log(tests.output || colorize('red', 'Vitest failed without output.'));
  } else {
    console.log(colorize('green', 'Vitest: OK'));
  }

  if (typecheck.code === 0 && tests.code === 0) {
    printHeading('ASSIGNMENT STATUS: COMPLETED', 'green');
    console.log(colorize('green', 'All checks passed. The current solution is valid.'));
  } else {
    printHeading('ASSIGNMENT STATUS: NOT COMPLETED', 'red');
    console.log(colorize('yellow', 'Fix the errors above and save the file to run checks again.'));
  }

  isRunning = false;

  if (rerunRequested) {
    rerunRequested = false;
    void executeChecks('queued file change');
  }
}

function scheduleChecks(reason) {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    void executeChecks(reason);
  }, SETTLE_MS);
}

function isIgnored(name) {
  return IGNORED_NAMES.has(name) || name.startsWith('.') || name.endsWith('~');
}

// Adds every directory and file under `dir` to the given collections.
function collect(dir, dirs, files) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return;
  }
  dirs.push(dir);
  for (const entry of entries) {
    if (isIgnored(entry.name)) continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) collect(path, dirs, files);
    else files.push(path);
  }
}

// Files are compared by content: a save without changes or a repeated event never starts a run.
function takeSnapshot(files) {
  const next = new Map();
  for (const file of files) {
    try {
      next.set(file, readFileSync(file, 'latin1'));
    } catch (error) {
      // A locked file is not a deleted one: keep what we know about it.
      if (error.code !== 'ENOENT' && snapshot.has(file)) next.set(file, snapshot.get(file));
    }
  }
  return next;
}

function describeChanges(previous, next) {
  const changes = [];
  for (const [file, content] of next) {
    if (!previous.has(file)) changes.push(`new file ${file}`);
    else if (previous.get(file) !== content) changes.push(`change in ${file}`);
  }
  for (const file of previous.keys()) {
    if (!next.has(file)) changes.push(`${file} deleted`);
  }
  return changes.join(', ');
}

function closeWatcher(dir) {
  watchers.get(dir)?.close();
  watchers.delete(dir);
}

// Recursive fs.watch is not available everywhere, so every directory gets its own watcher.
function watchDirectories(dirs) {
  for (const dir of watchers.keys()) {
    if (!dirs.includes(dir)) closeWatcher(dir);
  }
  for (const dir of dirs) {
    if (watchers.has(dir)) continue;
    try {
      const watcher = watch(dir, scheduleScan);
      watcher.on('error', () => closeWatcher(dir));
      watchers.set(dir, watcher);
    } catch {
      // The poll below picks the changes up.
    }
  }
}

function scan() {
  try {
    const dirs = [];
    const files = [...WATCH_FILES];
    for (const root of WATCH_ROOTS) collect(root, dirs, files);

    const previous = snapshot;
    snapshot = takeSnapshot(files);
    watchDirectories(dirs);
    return describeChanges(previous, snapshot);
  } catch (error) {
    console.log(colorize('dim', `File watching: ${error.message}`));
    return '';
  }
}

function checkForChanges() {
  const changes = scan();
  if (changes) scheduleChecks(changes);
}

function scheduleScan() {
  clearTimeout(scanTimer);
  scanTimer = setTimeout(checkForChanges, 50);
}

console.log(colorize('cyan', 'StackBlitz status runner started.'));
console.log(colorize('dim', `Watching ${[...WATCH_ROOTS, ...WATCH_FILES].join(', ')}`));
scan();
setInterval(checkForChanges, POLL_MS);
void executeChecks('initial run');
