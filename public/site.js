const setup = document.querySelector('[data-setup]');
if (setup) {
  const picker = setup.querySelector('fieldset');
  const options = [...picker.querySelectorAll('input')];
  const steps = setup.querySelectorAll('[data-for]');
  function selectClient(input) {
    input.checked = true;
    for (const step of steps) {
      step.hidden = step.dataset.for === 'live' ? input.value === 'offline' : step.dataset.for !== input.value;
    }
    setup.querySelector('[data-instructions]').textContent =
      input.labels[0].textContent.trim() + ' instructions shown below.';
  }
  function followLink() {
    const target = options.find(option => '#' + option.value === location.hash);
    if (target) selectClient(target);
  }
  picker.addEventListener('change', event => {
    selectClient(event.target);
    history.replaceState(history.state, '', '#' + event.target.value);
  });
  window.addEventListener('hashchange', followLink);
  window.addEventListener('pageshow', followLink);
  selectClient(picker.querySelector(':checked'));
  followLink();
  picker.hidden = false;
}

const menu = document.querySelector('[data-nav]');
if (menu) {
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (menu.open && event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  menu.addEventListener('focusout', event => {
    if (event.relatedTarget && !menu.contains(event.relatedTarget)) menu.open = false;
  });
}

for (const button of document.querySelectorAll('[data-copy]')) {
  const code = button.previousElementSibling;
  const status = button.nextElementSibling;
  let timeout;
  button.hidden = false;
  button.addEventListener('click', async () => {
    clearTimeout(timeout);
    delete button.dataset.done;
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.dataset.done = '';
      status.textContent = 'Copied!';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Text selected. Use Copy.';
    }
    timeout = setTimeout(() => {
      delete button.dataset.done;
      status.textContent = '';
    }, 2000);
  });
}
