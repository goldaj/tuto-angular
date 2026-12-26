import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const revision = '523e0e49f1f8b31658f267d4bbf9733318e4a02c';
const toolkit = process.env.AGENT_TOOLKIT_DIR;

function blob(file) {
  return execFileSync('git', ['--no-replace-objects', '-C', toolkit, 'cat-file', 'blob', revision + ':' + file], {
    encoding: 'utf8',
    env: {...process.env, GIT_ALLOW_PROTOCOL: '', GIT_NO_LAZY_FETCH: '1'},
  });
}

function pinnedFile(id, file) {
  if (!toolkit) throw new Error('Set AGENT_TOOLKIT_DIR to a trusted local clone');
  const catalog = JSON.parse(blob('catalog/capabilities.json'));
  const entry = catalog.capabilities.find(item => item.id === id);
  if (entry?.status !== 'available' || !entry.entrypoints.includes(file)) {
    throw new Error('Unavailable capability: ' + id);
  }
  const local = path.resolve(toolkit, file);
  if (fs.readFileSync(local, 'utf8').replace(/\r\n/g, '\n') !== blob(file)) {
    throw new Error('Local module differs from pinned revision: ' + id);
  }
  return local;
}

const root = fileURLToPath(new URL('../', import.meta.url));
const file = pinnedFile('web-static-page-contract', 'tools/web-qa/static-page-contract/check.mjs');
const {check} = await import(pathToFileURL(file));

const profile = {
  required_files: ['src/favicon.ico', 'src/app/users/users.module.ts', 'src/app/todos/todos.module.ts'],
  files: [
    {path:'src/index.html', required:['<base href="/">', '<app-root></app-root>']},
    {path:'src/app/app.component.html', required:['<app-nav-bar>', '<router-outlet>']},
    {path:'src/app/shared/nav-bar/nav-bar.component.html', required:['routerLink="/users"', 'routerLink="/todos"']},
    {path:'src/app/app-routing.module.ts', required:["path: 'users'", "path: 'todos'", "redirectTo : 'todos'"]},
  ],
};

test('offline shell and navigation markers', () => {
  assert.deepEqual(check(root, profile), {passed:true, failures:[]});
  for (const [index, item] of profile.files.entries()) {
    const changed = structuredClone(profile);
    changed.files[index].required.push('__missing_navigation_marker__');
    assert.deepEqual(check(root, changed).failures, [
      {file:item.path, rule:'required', index:item.required.length + 1},
    ]);
  }
  assert.equal(check(root, {required_files:['src/absent.html']}).passed, false);
});
