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
  const choice = current < handoff ? 'Continuing' : 'Starting fresh';
  const period = turns === 1 ? 'for the next turn' : 'over ' + turns + ' turns';
  sim.querySelector('.verdict span').textContent = choice + ' costs less ' + period + '.';
  commands.forEach(el => { el.hidden = el.dataset.scenario !== state; });
}

slider.hidden = false;
sim.querySelector('fieldset').hidden = false;
sim.addEventListener('input', updateEstimate);
updateEstimate();
