'use strict';
const assert = require('assert');
const { launch, page, sleep } = require('./lib/cdp');
(async () => {
  const chrome = await launch();
  try {
    for (const width of [1440, 390]) {
      const p = await page(chrome, process.argv[2] || 'http://localhost:8093/updates.html', { width, height: 900 });
      let first = '';
      for (let attempt = 0; attempt < 30 && !first; attempt++) { first = await p.eval(() => document.querySelector('.update-entry')?.innerText || ''); if (!first) await sleep(200); }
      assert(first.includes('9.12.0') && first.includes('Tây Ninh') && first.includes('Đã phát hành') && !first.includes('chưa phát hành'), 'mục mới và trạng thái phát hành: ' + JSON.stringify(await p.eval(() => ({url:location.href, text:document.body.innerText.slice(0,350), ready:document.readyState}))) + ' JS ' + p.errors.slice(0,2));
      assert(await p.eval(() => document.documentElement.scrollWidth <= innerWidth + 1), 'không tràn ngang ' + width);
      await p.eval(() => { const input = document.querySelector('#updateSearch'); input.value = 'tay ninh'; input.dispatchEvent(new Event('input', { bubbles: true })); });
      await sleep(150);
      assert((await p.eval(() => document.querySelector('#updateTimeline')?.innerText || '')).includes('9.12.0'), 'tìm không dấu');
      assert.deepStrictEqual(p.errors, []);
      p.close();
    }
    console.log('PASS local-idol-context-browser: nhật ký bản build trên desktop/mobile, tìm không dấu, không lỗi trang');
  } finally { await chrome.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
