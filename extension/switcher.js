const isPopup = window === window.top;
document.documentElement.lang = chrome.i18n.getUILanguage();
document.body.className = isPopup ? 'popup' : 'overlay';

const list = document.getElementById('list');
list.ariaLabel = chrome.i18n.getMessage('shortName');
const port = chrome.runtime.connect({ name: 'switcher' });
const send = (message) => port.postMessage(message);
// 오래 누르고 있어도 service worker가 종료되지 않게 한다
const keepAlive = setInterval(() => send({ type: 'ping' }), 20000);

function image(className, src) {
  const img = document.createElement('img');
  img.className = className;
  img.alt = '';
  img.src = src;
  return img;
}

function faviconUrl(pageUrl, size) {
  const url = new URL(chrome.runtime.getURL('/_favicon/'));
  url.searchParams.set('pageUrl', pageUrl);
  url.searchParams.set('size', size);
  return url.href;
}

function card(item, index) {
  const element = document.createElement('div');
  element.className = 'card';
  element.role = 'option';
  element.title = item.title;

  const thumb = document.createElement('div');
  thumb.className = 'thumb';
  thumb.append(item.thumb ? image('shot', item.thumb) : image('big-icon', faviconUrl(item.url, 64)));

  const label = document.createElement('div');
  label.className = 'label';
  const title = document.createElement('span');
  title.textContent = item.title;
  label.append(image('icon', faviconUrl(item.url, 32)), title);

  element.append(thumb, label);
  // macOS에서는 Ctrl+클릭이 click이 아니라 contextmenu가 되므로 pointerdown을 쓴다
  element.addEventListener('pointerdown', (event) => {
    event.stopPropagation();
    send({ type: 'commit', index });
  });
  return element;
}

port.onMessage.addListener(({ items, index, close }) => {
  if (close) return window.close();
  if (items) {
    list.style.setProperty('--count', items.length);
    list.replaceChildren(...items.map(card));
  }
  [...list.children].forEach((element, i) => {
    element.setAttribute('aria-selected', String(i === index));
  });
});
port.onDisconnect.addListener(() => {
  clearInterval(keepAlive);
  if (isPopup) window.close();
});

document.addEventListener('contextmenu', (event) => event.preventDefault());
document.addEventListener('mousedown', (event) => event.preventDefault());
document.addEventListener('pointerdown', () => { if (!isPopup) send({ type: 'cancel' }); });

// 아래 키 처리는 팝업일 때만 쓰인다. 페이지 안 창은 포커스를 받지 않고 content.js가 처리한다.
document.addEventListener('keydown', (event) => {
  const action = {
    Tab: { type: 'move', step: event.shiftKey ? -1 : 1 },
    ArrowRight: { type: 'move', step: 1 },
    ArrowLeft: { type: 'move', step: -1 },
    Enter: { type: 'commit' },
    Escape: { type: 'cancel' },
  }[event.key];
  if (!action) return;
  event.preventDefault();
  send(action);
});
document.addEventListener('keyup', (event) => {
  if (event.key === 'Control' || event.key === 'Alt') send({ type: 'commit' });
});
