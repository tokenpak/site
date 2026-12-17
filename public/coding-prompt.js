// The page remains readable with scripts disabled.
(() => {
  const cart = document.querySelector('[data-cart]');
  const find = (name) => cart.querySelector('[data-' + name + ']');
  const prompt = find('prompt');
  const status = find('status');
  const choices = cart.querySelectorAll('[data-sample]');
  const copy = find('copy');
  find('controls').hidden = false;
  copy.hidden = false;

  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const run = JSON.parse(choice.dataset.sample);
      choices.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
      find('count').textContent = run.before + ' → ' + run.after;
      find('bar').style.width = (100 * run.after / run.before) + '%';
      find('effect').textContent = run.folded === 0
        ? 'No lines repeat. The SDK keeps the entire log and all four files.'
        : 'Folding 40 copies of one line saves ' + run.folded + ' estimated tokens. ' +
          (run.omitted ? 'Leaving out the optional notes.md saves another ' + run.omitted +
            '. The source, test and failure still fit.' : 'All four files fit.');
      find('budget').textContent = 'Prompt limit of ' + run.budget + ' tokens, plus 192 for the reply.';
      prompt.textContent = run.prompt;
      prompt.parentElement.scrollTop = 0;
      status.textContent = '';
    });
  }
  copy.addEventListener('click', async () => {
    const value = prompt.textContent;
    try {
      await navigator.clipboard.writeText(value);
      if (prompt.textContent === value) status.textContent = 'Prompt copied.';
    } catch {
      if (prompt.textContent !== value) return;
      const range = document.createRange();
      range.selectNodeContents(prompt);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      status.textContent = 'Use your device’s Copy command to copy the selected prompt.';
    }
  });
})();
