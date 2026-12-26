(() => {
  const card = document.querySelector('[data-journey]');
  if (!card) return;
  const pages = [...card.querySelectorAll('[data-page]')];
  const back = card.querySelector('.back');
  const next = card.querySelector('.next');
  const count = card.querySelector('[data-count]');
  const announce = card.querySelector('[data-announce]');
  const expired = card.querySelector('[value=expired]');
  const detected = card.querySelector('[data-sample] input');
  const handoff = card.querySelector('[value=handoff]');
  const history = card.querySelector('[value=history]');
  const limit = Number(card.dataset.limit);
  const freshCost = Number(handoff.dataset.cost);
  const cacheChoice = () => card.querySelector('[name=demo-cache]:checked');
  const historyCost = () => Number(cacheChoice().dataset.cost);
  const paused = () => history.checked && historyCost() > limit;
  let active = 0;

  function feedback(selector, text, warning = false) {
    const note = card.querySelector(selector);
    note.toggleAttribute('data-warning', warning);
    note.textContent = text;
  }

  function reflectChoices() {
    const cost = historyCost();
    const difference = '$' + Math.abs(cost - freshCost).toFixed(4);
    feedback('[data-cache-note]', expired.checked
      ? 'The cache expired, so the provider processes the history again.'
      : 'With a warm cache, the provider can reuse earlier text for this turn.');

    card.querySelector('[data-brief]').hidden = detected.checked;
    card.querySelector('[data-blocked]').hidden = !detected.checked;
    feedback('[data-evidence]', detected.checked
      ? 'Switch to the clean example to review the handoff.'
      : 'Review the brief before sharing it.', detected.checked);

    card.querySelector('[data-cache]').textContent = expired.checked ? 'Expired cache' : 'Warm cache';
    card.querySelector('[data-history]').textContent = '$' + cost.toFixed(4);
    if (paused()) {
      feedback('[data-budget]', 'Paused by TokenPakGuard. The full chat exceeds your limit.', true);
    } else {
      const cheaper = cost < freshCost ? 'Keeping the chat' : 'Using the Pak';
      feedback('[data-budget]', 'Within budget. ' + cheaper + ' costs ' + difference + ' less for this turn.');
    }

    card.querySelector('[data-result]').textContent = handoff.checked
      ? 'You paste the reviewed Pak into a fresh chat. Claude Code can now check the retry without reading the entire thread.'
      : 'You stay in Claude Code. The provider can reuse earlier text, so you can test the retry in the original thread.';
    card.querySelector('[data-route]').textContent = handoff.checked ? 'Fresh chat' : 'Same chat';
    card.querySelector('[data-context]').textContent = handoff.checked ? '2,500 tokens' : '80,000 tokens';
    card.querySelector('[data-estimate]').textContent = '$' + (handoff.checked ? freshCost : cost).toFixed(4);
    card.querySelector('[data-compare]').dataset.compare = cacheChoice().value;

    let action = pages[active].dataset.next;
    if (active === 1 && detected.checked) action = 'Use clean example';
    if (active === 2 && history.checked) action = paused() ? 'Select handoff' : 'Keep this chat';
    next.querySelector('span').textContent = action;
  }

  function show(index) {
    // Keep the keyboard on a visible control when a step with a focused input closes.
    if (pages[active].contains(document.activeElement)) next.focus({preventScroll:true});
    active = index;
    pages.forEach((page, i) => {
      page.inert = i !== active;
      page.setAttribute('aria-hidden', String(i !== active));
    });
    card.style.setProperty('--progress', active / (pages.length - 1) * 100 + '%');
    count.textContent = (active + 1) + ' / ' + pages.length;
    if (!active && document.activeElement === back) next.focus({preventScroll:true});
    back.disabled = !active;
    reflectChoices();
    announce.textContent = 'Step ' + (active + 1) + ' of ' + pages.length + '. ' + pages[active].querySelector('.story').innerText + ' ' + pages[active].querySelector('.scene').innerText;
  }

  function reset() {
    expired.checked = true;
    detected.checked = false;
    handoff.checked = true;
    show(0);
  }

  function advance() {
    if (active === pages.length - 1) return reset();
    // A blocked choice needs a separate review before moving on.
    if (active === 1 && detected.checked) {
      detected.checked = false;
      return reflectChoices();
    }
    if (active === 2 && paused()) {
      handoff.checked = true;
      return reflectChoices();
    }
    show(active + 1);
  }

  card.querySelector('[data-sample]').hidden = false;
  card.querySelectorAll('input').forEach(input => {
    input.disabled = false;
    input.addEventListener('change', reflectChoices);
  });
  back.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', event => {
    advance();
    if (event.detail === 0) {
      // Keyboard users can explore the new options without tabbing backwards.
      pages[active].querySelector('input:checked, input[type=checkbox], a')?.focus({preventScroll:true});
    }
  });
  card.addEventListener('click', event => {
    if (event.target.closest('button, input, label, a, summary')) return;
    if (!window.getSelection()?.isCollapsed) return;
    advance();
  });
  document.querySelectorAll('[data-step-link]').forEach(link => link.addEventListener('click', reset));
  card.dataset.ready = '';
  card.querySelector('.controls').hidden = false;
  card.querySelector('.progress').hidden = false;
  reset();
})();
