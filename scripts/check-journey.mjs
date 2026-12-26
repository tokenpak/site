// Run against the built Astro preview. See README.md for browser setup.
import assert from 'node:assert/strict';
import { chromium, firefox, webkit } from 'playwright';
import { pathToFileURL } from 'node:url';

const launch = {
  claude: 'tokenpak claude',
  codex: 'tokenpak codex',
  antigravity: 'tokenpak gemini --client antigravity',
  gemini: 'tokenpak gemini --client gemini',
};

export async function checkJourney(browser, url) {
  const errors = [];
  const page = await browser.newPage({ viewport:{width:390,height:844}, reducedMotion:'reduce' });
  page.setDefaultTimeout(5000);
  page.on('pageerror', err => errors.push(err.message));
  page.on('requestfailed', request => errors.push(request.url()));
  await page.goto(url);
  const $ = selector => page.locator(selector);
  const hash = () => new URL(page.url()).hash;
  const checkWidth = async () => assert.equal(await page.evaluate(() =>
    document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, page.url());
  await page.evaluate(() => document.fonts.ready);
  const hero = $('.art img');
  assert.equal(await hero.count(), 1);
  assert.ok(await hero.evaluate(img => img.naturalWidth > 0));
  assert.equal(await hero.evaluate(img => getComputedStyle(img).filter), 'none');
  assert.equal(await $('.art .pixels').count(), 0);
  assert.ok(await $('.progress .track img').evaluate(img => img.naturalWidth > 0 && img.src === document.querySelector('header .brand img').src));
  const trail = $('.art .trail');
  const fragments = $('.art .fragments');
  const stillPixels = $('.art .still-pixels');
  assert.equal(await trail.evaluate(el => getComputedStyle(el).animationName), 'none');
  await fragments.waitFor({ state:'hidden' });
  assert.ok(await stillPixels.isVisible());
  assert.equal(await hero.evaluate(img => getComputedStyle(img).clipPath), 'none');
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await fragments.waitFor({ state:'visible' });
  assert.ok(await stillPixels.isHidden());
  assert.match(await hero.evaluate(img => getComputedStyle(img).clipPath), /#box-edge/);
  assert.ok(await fragments.evaluate(async canvas => {
    const before = canvas.toDataURL();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    return canvas.toDataURL() !== before;
  }), 'The detached pixels drift between frames');
  const loop = await trail.evaluateHandle(el => el.getAnimations()[0]);
  assert.ok(await loop.evaluate(a => a?.effect.getTiming().iterations === Infinity && a.playState === 'running'));
  await $('.art .label').hover();
  assert.ok(await trail.evaluate((el, a) => el.getAnimations()[0] === a, loop), 'Hover keeps the route moving without restarting');
  await loop.dispose();
  await page.emulateMedia({ reducedMotion:'reduce' });
  assert.equal(await trail.evaluate(el => getComputedStyle(el).animationName), 'none');
  await fragments.waitFor({ state:'hidden' });
  assert.ok(await stillPixels.isVisible());
  assert.equal(await hero.evaluate(img => getComputedStyle(img).clipPath), 'none');
  await $('[data-nav] summary').click();
  await page.keyboard.press('Escape');
  assert.equal(await $('[data-nav] nav').isVisible(), false);
  await $('[data-nav] summary').click();
  await $('[data-nav] nav a').first().click();
  assert.equal(hash(), '#how-it-works');
  assert.equal(await $('[data-nav] nav').isVisible(), false);

  await $('.art .label').click();
  assert.equal(hash(), '#how-it-works');
  const next = $('.ticket .next');
  const step = async index => {
    assert.equal(await $('[data-page]:visible').count(), 1);
    assert.equal(await $('#example-' + index).isVisible(), true);
    assert.equal(await $('[data-count]').textContent(), (index + 1) + ' / 4');
    assert.equal(await $('.delivery').isVisible(), index === 3);
    const progress = await $('.progress .track').evaluate(track => {
      const line = track.getBoundingClientRect();
      const marker = track.querySelector('span').getBoundingClientRect();
      return (marker.left + marker.width / 2 - line.left) / line.width;
    });
    assert.ok(Math.abs(progress - index / 3) < .05, 'Parcel matches the current demo step');
    await checkWidth();
  };
  const curves = JSON.parse(await $('[data-curves]').getAttribute('data-curves'));
  const amount = cost => '$' + cost.toFixed(4);
  const warm = $('[name=demo-cache][value=warm]');
  const expired = $('[name=demo-cache][value=expired]');
  const detected = $('[data-sample] input');
  const full = $('[value=history]');
  const pak = $('[value=handoff]');
  const back = $('.ticket .back');
  const limit = Number(await $('.ticket').getAttribute('data-limit'));
  assert.ok(curves.expired[0] > limit && curves.fresh[0] < limit && curves.warm[0] < curves.fresh[0]);
  await step(0);
  assert.ok(await expired.isChecked());
  assert.deepEqual(await $('#example-0 b').allTextContents(), [amount(curves.warm[0]), amount(curves.expired[0])]);
  await next.press('Enter');
  await step(1);
  assert.ok(await detected.evaluate(el => document.activeElement === el));
  await detected.press('Space');
  assert.ok(await $('[data-blocked]').isVisible());
  assert.ok(await $('[data-brief]').isHidden());
  assert.match(await next.textContent(), /clean example/);
  await next.click();
  await step(1);
  assert.ok(await $('[data-brief]').isVisible());
  assert.ok(await $('[data-blocked]').isHidden());
  await next.click();
  await step(2);
  await full.check();
  assert.match(await $('[data-budget]').textContent(), /Paused/);
  await next.press('Space');
  await step(2);
  assert.ok(await pak.isChecked());
  await next.click();
  await step(3);
  assert.equal(await $('[data-estimate]').textContent(), amount(curves.fresh[0]));
  assert.match(await $('[data-route]').textContent(), /Fresh/);
  await back.click();
  assert.ok(await pak.isChecked());
  await next.click();
  await $('#example-3 a').click();
  assert.equal(hash(), '#features');
  assert.deepEqual(await $('.chart strong').allTextContents(), await $('#example-2 b').allTextContents());
  await $('#turns').fill('5');
  await $('.watch').click();
  await step(0);

  // The cheaper choice reverses when the provider can reuse the history.
  await warm.check();
  await next.click();
  await next.click();
  await step(2);
  assert.equal(await $('[data-history]').textContent(), amount(curves.warm[0]));
  await full.check();
  assert.match(await $('[data-budget]').textContent(), /Within budget/);
  await next.click();
  await step(3);
  assert.equal(await $('[data-estimate]').textContent(), amount(curves.warm[0]));
  assert.match(await $('[data-route]').textContent(), /Same/);
  await $('[data-compare]').click();
  assert.equal(await $('#turns').inputValue(), '1');
  assert.ok(await $('.sim [value=warm]').isChecked());
  assert.deepEqual(await $('.chart strong').allTextContents(), await $('#example-2 b').allTextContents());
  await next.click();
  await step(0);
  assert.ok(await expired.isChecked());
  assert.ok(await pak.isChecked());
  assert.ok(!(await detected.isChecked()));

  await $('.sim details summary').click();
  for (const state of ['warm', 'expired']) {
    await $('.sim input[value=' + state + '] + span').click();
    assert.match(await $('[data-scenario]:visible code').textContent(), new RegExp('--cache ' + state + '$'));
    assert.match(await $('.threshold').textContent(), state === 'warm' ? /message 7/ : /first message/);
    for (let i=0; i<8; i++) {
      await $('#turns').fill(String(i+1));
      const pair = [curves[state][i],curves.fresh[i]];
      assert.deepEqual(await $('.chart strong').allTextContents(), pair.map(x => '$'+x.toFixed(4)));
      assert.match(await $('.verdict').textContent(), pair[0] < pair[1] ? /Keeping/ : /Starting/);
    }
  }

  await $('.hero .primary').click();
  assert.deepEqual(await $('#start code:visible').allTextContents(), ['python -m pip install tokenpak','tokenpak demo']);
  for (const [id, command] of Object.entries(launch)) {
    await $('[aria-label="Integration guides"] a[href="#'+id+'"]').click();
    await page.waitForFunction(id => document.querySelector('input[name=client]:checked').value === id, id);
    assert.equal(hash(), '#'+id);
    assert.deepEqual(await $('#start code:visible').allTextContents(),
      ['python -m pip install tokenpak','tokenpak serve --profile balanced --stats-footer',command]);
    await checkWidth();
  }
  await $('#start [value=codex]').check();
  assert.equal(hash(), '#codex');
  await page.reload();
  assert.equal(await $('.client:visible code').textContent(), launch.codex);
  await $('#start li details summary:visible').click();
  assert.equal(await $('#start li details code').textContent(), 'tokenpak status');
  await $('#start [value=offline]').check();
  assert.equal(await $('#start .client:visible').count(), 0);
  // Simulate denied clipboard access without changing the system clipboard.
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', {value:undefined,configurable:true}));
  await $('#start [data-copy]:visible').last().click();
  assert.equal(await page.evaluate(() => window.getSelection().toString()), 'tokenpak demo');
  for (const width of [320,360,390,520,680,768,831,960,1101,1161,1280,1440,1920]) {
    await page.setViewportSize({width,height:850});
    await checkWidth();
    assert.ok(await $('.ticket b').evaluateAll(prices => prices.every(price =>
      price.offsetHeight < 2 * parseFloat(getComputedStyle(price).fontSize)
    )), 'Demo prices must fit on one line at ' + width + 'px');
  }
  assert.deepEqual(errors, []);
  await page.close();

  const plain = await browser.newPage({javaScriptEnabled:false, viewport:{width:320,height:740}});
  await plain.goto(url);
  assert.ok(await plain.locator('.still-pixels').isVisible());
  assert.equal(await plain.locator('.art img').evaluate(img => getComputedStyle(img).clipPath), 'none');
  assert.equal(await plain.locator('[data-page] h3:visible').count(),4);
  assert.ok(await plain.locator('[data-brief]').isVisible());
  assert.ok(await plain.locator('[data-blocked]').isHidden());
  assert.ok(await plain.locator('[data-sample]').isHidden());
  assert.deepEqual(await plain.locator('.client code:visible').allTextContents(), Object.values(launch));
  assert.equal(await plain.locator('[data-copy]:visible').count(),0);
  await plain.close();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const url = process.argv[2] ?? 'http://127.0.0.1:4321/';
  for (const engine of [chromium,firefox,webkit]) {
    const browser = await engine.launch();
    try {
      await checkJourney(browser, url);
      console.log(engine.name(), 'passed');
    } finally {
      await browser.close();
    }
  }
}
