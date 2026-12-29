const t = (key, ...args) => chrome.i18n.getMessage(key, args);
document.documentElement.lang = chrome.i18n.getUILanguage();
document.title = t('shortName');
for (const element of document.querySelectorAll('[data-i18n]')) {
  element.textContent = t(element.dataset.i18n);
}

const code = `for (const [commandName, keybinding] of [['switch-next', 'Ctrl+Tab'], ['switch-prev', 'Ctrl+Shift+Tab']]) {
  await chrome.developerPrivate.updateExtensionCommand({ extensionId: '${chrome.runtime.id}', commandName, keybinding });
}`;
document.getElementById('code').textContent = code;

document.getElementById('open').addEventListener('click', () => {
  chrome.tabs.create({ url: 'chrome://extensions/shortcuts' });
});
document.getElementById('copy').addEventListener('click', async (event) => {
  await navigator.clipboard.writeText(code);
  event.target.textContent = t('setupCopied');
});

async function refresh() {
  const commands = await chrome.commands.getAll();
  const next = commands.find((command) => command.name === 'switch-next')?.shortcut ?? '';
  const connected = /Tab|⇥/.test(next);
  const status = document.getElementById('status');
  status.className = connected ? 'ok' : '';
  status.textContent = connected
    ? t('statusOk', next)
    : t('statusNo', next || t('none'));
}
refresh();
window.addEventListener('focus', refresh);
