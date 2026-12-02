const { chromium } = require('playwright');
(async () => {
  const dir = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + dir + '/30-videos-tiktok-bonapp.html');
  await p.pdf({ path: dir + '/30-videos-tiktok-bonapp.pdf', format: 'A4', printBackground: true,
    margin: { top: '14mm', bottom: '14mm', left: '12mm', right: '12mm' },
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#888">BonApp × TikTok · page <span class="pageNumber"></span>/<span class="totalPages"></span></div>' });
  await p.setViewportSize({ width: 900, height: 1300 });
  const shots = [['top', 0], ['cal', null], ['j1', null]];
  await p.screenshot({ path: dir + '/shot_top.png' });
  const y1 = await p.evaluate(() => { const h=[...document.querySelectorAll('h2')].find(e=>e.textContent.startsWith('3.')); return h.getBoundingClientRect().top + scrollY; });
  await p.evaluate(y => scrollTo(0, y - 10), y1); await p.screenshot({ path: dir + '/shot_cal.png' });
  const y2 = await p.evaluate(() => { const h=[...document.querySelectorAll('h3')].find(e=>e.textContent.startsWith('J12')); return h.getBoundingClientRect().top + scrollY; });
  await p.evaluate(y => scrollTo(0, y - 10), y2); await p.screenshot({ path: dir + '/shot_j12.png' });
  await b.close();
})();
