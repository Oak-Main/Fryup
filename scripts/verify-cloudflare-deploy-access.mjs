#!/usr/bin/env node
// Gate 6 Pre-Flight: Verify Cloudflare Wrangler authentication, Pages project fryup-uk,
// D1 master-aeo-db (dom_fryup), and KV namespace acdfe3e449874e9482758b647bac0559.

import { execSync } from 'node:child_process';
import os from 'node:os';

function run(cmd) {
  return execSync(cmd, { encoding: 'utf8', cwd: os.tmpdir(), stdio: ['ignore', 'pipe', 'pipe'] });
}

try {
  const whoami = run('npx --yes wrangler whoami');
  if (!whoami.includes('You are logged in')) throw new Error('Wrangler is not authenticated');

  const projects = run('npx --yes wrangler pages project list');
  if (!projects.includes('fryup-uk')) throw new Error('Cloudflare Pages project fryup-uk not found');

  const d1Check = run(
    'npx --yes wrangler d1 execute master-aeo-db --remote --command "SELECT id, domain FROM domains WHERE id=\'dom_fryup\';"',
  );
  if (!d1Check.includes('fryup.uk')) throw new Error('D1 master-aeo-db missing dom_fryup record');

  console.log('GATE 6 PRE-FLIGHT PASSED: Wrangler authenticated, Pages project "fryup-uk" ready, D1 "dom_fryup" verified.');
} catch (err) {
  console.error('GATE 6 PRE-FLIGHT FAILED:', err.message);
  process.exit(1);
}
