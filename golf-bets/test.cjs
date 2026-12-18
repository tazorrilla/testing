const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'dist');
const srv = http.createServer((q, r) => { let p = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]);
  r.setHeader('content-type', p.endsWith('.js') ? 'text/javascript' : p.endsWith('.css') ? 'text/css' : 'text/html'); r.end(fs.readFileSync(p)); }).listen(8765);
const pars = Object.fromEntries([4,4,3,5,4,4,3,5,4, 4,5,3,4,4,4,3,5,4].map((p,i)=>[i+1,p]));
const s = (base) => Object.fromEntries(Object.entries(pars).map(([h,p])=>[h,p+base+(h%3==0?1:0)]));
(async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 420, height: 900 } });
  pg.on('pageerror', e => console.log('PAGEERR', e.message));
  await pg.addInitScript(({pars, c1, c2}) => {
    localStorage.setItem('golf-bets/round', JSON.stringify({players:['Tom','Ann','Bob','Cy','Dee','Ed'].map((n,i)=>({id:'p'+i,name:n})),holeCount:18,pars:Array(18).fill(4),
      scores:Object.fromEntries([0,1,2,3,4,5].map(i=>['p'+i,Array(18).fill(null)])),games:{skins:{enabled:true,amount:5}},teams:{}}));
    let call = 0;
    window.claude = { use: async () => ({ limits: async () => ({ images: true }), json: async (prompt, o) => {
      window.__prompts = (window.__prompts||[]).concat(prompt);
      const size = o.images[0].size; await new Promise(r=>setTimeout(r,300));
      return o.images[0].name === 'card1.png' ? c1 : c2; } }) };
  }, { pars, c1: { format:'strokes', pars, players:[{nameOnCard:'TOM',player:'Tom',scores:s(0)},{nameOnCard:'ANN',player:'Ann',scores:s(1)},{nameOnCard:'BOB',player:'Bob',scores:s(2)},{nameOnCard:'CY',player:'Cy',scores:s(-1)}]},
       c2: { format:'relative', pars, players:[{nameOnCard:'D',player:null,scores:Object.fromEntries(Object.keys(pars).map(h=>[h,h<3?1:0]))},{nameOnCard:'Ed',player:'Ed',scores:{1:2,2:-1}}], unclear:[{nameOnCard:'Ed',hole:2,reason:'4 or 9?'}]} });
  await pg.goto('http://localhost:8765/');
  await pg.evaluate(() => { window.__s1 = 0; });
  const fs1 = fs.statSync('card1.png').size; await pg.evaluate(s => window.__s1 = s, fs1);
  const btns = await pg.locator('button').allInnerTexts(); console.log('buttons:', btns.join(' | '));
  await pg.getByRole('button', { name: /Back to scores|Enter scores/ }).click().catch(()=>{});
  await pg.waitForTimeout(300);
  await pg.getByText(/Scan scorecard/).first().click();
  await pg.waitForTimeout(300);
  // Flow A: pick one photo, then add second from review
  await pg.locator('input[type=file]').first().setInputFiles('card1.png');
  await pg.getByText('Check the numbers').waitFor();
  await pg.screenshot({ path: 'shot1.png', fullPage: true });
  await pg.locator('input[type=file]').first().setInputFiles('card2.png'); // first file input on review = add
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: 'shot2.png', fullPage: true });
  const rows = await pg.locator('.scan-grid tbody tr').evaluateAll(trs => trs.map(t => t.querySelector('small').textContent + ' -> ' + (t.querySelector('select').selectedOptions[0]?.text) + ' total ' + t.querySelector('td.tot').innerText.replace(/\n/g,' ')));
  console.log(rows.join('\n')); console.log('par total', await pg.locator('.par-row th.tot').innerText());
  console.log('prompt2 tail:', (await pg.evaluate(()=>window.__prompts.at(-1))).split('\n').slice(2,5).join(' / '));
  // Flow B: start over with both photos at once
  await pg.locator('input[type=file]').nth(1).setInputFiles(['card1.png','card2.png']);
  await pg.waitForTimeout(150); await pg.screenshot({ path: 'shot3.png' });
  await pg.getByText('Check the numbers').waitFor(); await pg.waitForTimeout(200);
  console.log('B rows', await pg.locator('.scan-grid tbody tr').count(), 'photos', await pg.locator('.photos img').count());
  await b.close(); srv.close();
})();
