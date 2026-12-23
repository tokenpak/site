(() => {
  const card = document.querySelector('[data-journey]');
  if (!card) return;
  const pages = [...card.querySelectorAll('[data-page]')];
  const back = card.querySelector('.back');
  const next = card.querySelector('.next');
  const count = card.querySelector('[data-count]');
  const announce = card.querySelector('[data-announce]');
  const sources = [...card.querySelectorAll('input[type=checkbox]')];
  const evidence = card.querySelector('[data-evidence]');
  const handoff = card.querySelector('[value=handoff]');
  const budget = card.querySelector('[data-budget]');
  const fullEvidence = evidence.textContent;
  const withinBudget = budget.textContent;
  let active = 0;

  function reflectChoices() {
    const missing = sources.filter(input => !input.checked).length;
    evidence.toggleAttribute('data-warning', missing > 0);
    if (!missing) evidence.textContent = fullEvidence;
    else if (missing > 1) evidence.textContent = 'Restore the sources so Claude Code gets the rule, failed fixes and test results.';
    else if (!sources[0].checked) evidence.textContent = 'Without the decision, the agent might erase chats to fix the trial length.';
    else if (!sources[1].checked) evidence.textContent = 'Without the notes, the agent may try editing the prompt or FAQ again.';
    else evidence.textContent = 'Without the test log, the agent can’t see which chats use the old policy.';

    budget.toggleAttribute('data-warning', !handoff.checked);
    budget.textContent = handoff.checked ? withinBudget : 'Paused by TokenPakGuard. The full chat exceeds your limit.';
    let action = pages[active].dataset.next;
    if (active === 1 && missing) action = 'Restore & compare';
    if (active === 2 && !handoff.checked) action = 'Use the Pak instead';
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

  function includeAll() {
    sources.forEach(input => input.checked = true);
  }

  function reset() {
    includeAll();
    handoff.checked = true;
    show(0);
  }

  function advance() {
    if (active === pages.length - 1) return reset();
    if (active === 1) includeAll();
    if (active === 2) handoff.checked = true;
    show(active + 1);
  }

  card.querySelectorAll('input').forEach(input => {
    input.disabled = false;
    input.addEventListener('change', reflectChoices);
  });
  back.addEventListener('click', () => show(active - 1));
  next.addEventListener('click', event => {
    advance();
    if (event.detail === 0) {
      // Keyboard users can explore the new options without tabbing backwards.
      pages[active].querySelector('input:checked, a')?.focus({preventScroll:true});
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
