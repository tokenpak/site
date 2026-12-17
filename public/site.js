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
