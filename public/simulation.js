const sim = document.querySelector('[data-curves]');
const curves = JSON.parse(sim.dataset.curves);
const slider = sim.querySelector('input[type="range"]');
const commands = sim.querySelectorAll('[data-scenario]');
const costs = sim.querySelectorAll('strong');
const bars = sim.querySelectorAll('.bar');

function updateEstimate() {
  const state = sim.querySelector('input:checked').value;
  const turns = Number(slider.value);
  const current = curves[state][turns - 1];
  const handoff = curves.fresh[turns - 1];
  sim.querySelector('[data-turns]').textContent = turns;
  [current, handoff].forEach((cost, i) => {
    costs[i].textContent = '$' + cost.toFixed(4);
    bars[i].style.width = cost / Math.max(current, handoff) * 100 + '%';
  });
  const firstCheaper = curves[state].findIndex((cost, i) => cost > curves.fresh[i]) + 1;
  const threshold = firstCheaper === 1
    ? 'The handoff costs less from the first message.'
    : firstCheaper
      ? 'The handoff starts to cost less at message ' + firstCheaper + '.'
      : 'The handoff never costs less over these messages.';
  sim.querySelector('.threshold').textContent = threshold;
  slider.setAttribute('aria-valuetext', turns + (turns === 1 ? ' message' : ' messages'));
  const choice = current < handoff ? 'Keeping this chat' : 'Starting fresh';
  const difference = Math.abs(current - handoff).toFixed(4);
  sim.querySelector('.verdict span').textContent = current === handoff
    ? 'Both options cost the same.'
    : choice + ' costs $' + difference + ' less in total.';
  commands.forEach(el => { el.hidden = el.dataset.scenario !== state; });
}

slider.hidden = false;
sim.querySelector('fieldset').hidden = false;
sim.addEventListener('input', updateEstimate);
document.querySelector('[data-compare]')?.addEventListener('click', event => {
  const state = event.currentTarget.dataset.compare;
  const option = sim.querySelector('input[value="' + state + '"]');
  if (!option) return;
  option.checked = true;
  slider.value = slider.min;
  updateEstimate();
});
updateEstimate();
