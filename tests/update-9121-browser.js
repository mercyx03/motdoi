'use strict';
const assert = require('assert');
const path = require('path');
const { spawn } = require('child_process');
const { launch, page, sleep } = require('./lib/cdp');
const root = path.join(__dirname, '..'), port = 8097;
const server = spawn(process.execPath, [path.join(root, 'tools/serve.js')], {
  cwd: root, env: { ...process.env, MOTDOI_ROOT: 'dist', PORT: String(port) }, stdio: 'ignore'
});
(async () => {
  let chrome;
  try {
    let ready = false;
    for (let i = 0; i < 40; i++) {
      try { ready = (await fetch('http://127.0.0.1:' + port + '/updates.html')).ok; if (ready) break; } catch (_) { /* starting */ }
      await sleep(100);
    }
    assert(ready, 'local dist server is ready');
    chrome = await launch();
    for (const width of [390, 1280]) {
      const p = await page(chrome, 'http://127.0.0.1:' + port + '/updates.html', { width, height: 950 });
      try {
        const state = await p.eval(() => {
          const first = document.querySelector('#updateTimeline .update-entry');
          return { first: first && first.innerText, overflow: document.documentElement.scrollWidth > innerWidth + 1,
            embedded: !!document.querySelector('#updateHistoryData') };
        });
        assert(state.embedded && /9\.12\.1/.test(state.first) && /Đã phát hành/.test(state.first) && !/chưa phát hành/.test(state.first), 'released note first at ' + width);
        assert(!state.overflow, 'no horizontal overflow at ' + width);
        await p.eval(() => { const q = document.querySelector('#updateSearch'); q.value = 'con rieng'; q.dispatchEvent(new Event('input', { bubbles: true })); });
        await sleep(100);
        assert((await p.eval(() => document.querySelector('#updateTimeline').innerText)).includes('9.12.1'), 'unaccented search at ' + width);
        assert.deepStrictEqual(p.errors, [], 'no browser error at ' + width);
      } finally { p.close(); }
    }
  } finally { if (chrome) await chrome.close(); server.kill(); }
  console.log('PASS update 9.12.1 at mobile and desktop widths');
})().catch(e => { console.error(e); process.exitCode = 1; });
