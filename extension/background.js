const MAX_ITEMS = 5; // 현재 탭을 포함해 보여줄 탭 개수
const SHOW_DELAY_MS = 100; // 이보다 빨리 Ctrl을 떼면 창을 띄우지 않고 바로 이동한다
const VIEW_TIMEOUT_MS = 1500; // 페이지 안 창이 이 시간 안에 뜨지 않으면 팝업으로 대신한다
const CAPTURE_DELAY_MS = 350;
const THUMB_WIDTH = 400;
const THUMB_HEIGHT = 250;
const MAX_THUMBS = 30;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const thumbKey = (tabId) => `thumb:${tabId}`;

// ── 최근 사용 순서 ───────────────────────────────────────────
// tab.lastAccessed는 백그라운드로 연 탭도 최근으로 치므로 직접 기록한다.
let mru = [];
const mruReady = chrome.storage.session.get('mru').then((data) => {
  mru = [...new Set([...mru, ...(data.mru ?? [])])];
});

async function updateMru(change) {
  await mruReady;
  mru = change(mru);
  await chrome.storage.session.set({ mru });
}
const touch = (tabId) => updateMru((list) => [tabId, ...list.filter((id) => id !== tabId)]);

async function recentTabs(windowId) {
  const [tabs] = await Promise.all([chrome.tabs.query({ windowId }), mruReady]);
  const rank = (tab) => {
    if (tab.active) return -1;
    const index = mru.indexOf(tab.id);
    return index < 0 ? Infinity : index;
  };
  return tabs
    .map((tab) => ({ tab, rank: rank(tab) }))
    .sort((a, b) =>
      a.rank === b.rank ? (b.tab.lastAccessed ?? 0) - (a.tab.lastAccessed ?? 0) : a.rank - b.rank)
    .slice(0, MAX_ITEMS)
    .map(({ tab }) => tab);
}

// ── 미리보기 이미지 (메모리에만 보관, 디스크에 쓰지 않음) ─────
const captureTimers = new Map();

function scheduleCapture(windowId) {
  clearTimeout(captureTimers.get(windowId));
  captureTimers.set(windowId, setTimeout(() => {
    captureTimers.delete(windowId);
    capture(windowId).catch(() => {}); // chrome:// 등 캡처할 수 없는 화면은 아이콘으로 표시한다
  }, CAPTURE_DELAY_MS));
}

async function capture(windowId) {
  const activeTab = async () => (await chrome.tabs.query({ windowId, active: true }))[0];
  const before = await activeTab();
  if (!before || before.incognito || session) return;
  const shot = await chrome.tabs.captureVisibleTab(windowId, { format: 'jpeg', quality: 80 });
  const after = await activeTab();
  // 캡처 도중 탭이 바뀌거나 선택 창이 떴으면 잘못된 이미지이므로 버린다
  if (session || after?.id !== before.id || after.url !== before.url) return;

  const thumb = await shrink(shot);
  await mruReady;
  await chrome.storage.session.set({ [thumbKey(before.id)]: thumb });
  await chrome.storage.session.remove(mru.slice(MAX_THUMBS).map(thumbKey));
}

async function shrink(dataUrl) {
  const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
  const scale = Math.min(THUMB_WIDTH / bitmap.width, THUMB_HEIGHT / bitmap.height);
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);
  const canvas = new OffscreenCanvas(width, height);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();
  const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.75 });
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:image/jpeg;base64,${btoa(binary)}`;
}

chrome.tabs.onActivated.addListener(({ tabId, windowId }) => {
  touch(tabId);
  scheduleCapture(windowId);
});
chrome.tabs.onUpdated.addListener((tabId, change, tab) => {
  if (change.url) chrome.storage.session.remove(thumbKey(tabId));
  if (tab.active && (change.url || change.status === 'complete')) scheduleCapture(tab.windowId);
});
chrome.tabs.onRemoved.addListener((tabId) => {
  updateMru((list) => list.filter((id) => id !== tabId));
  chrome.storage.session.remove(thumbKey(tabId));
});
chrome.tabs.onReplaced.addListener((addedId, removedId) => {
  updateMru((list) => list.map((id) => (id === removedId ? addedId : id)));
  chrome.storage.session.remove(thumbKey(removedId));
});

// ── 탭 선택 ──────────────────────────────────────────────────
// session: 단축키를 누른 순간부터 Ctrl을 뗄 때까지의 상태
let session = null;

const currentIndex = (s) => ((s.steps % s.tabs.length) + s.tabs.length) % s.tabs.length;

function begin(tab, steps, view) {
  const s = { windowId: tab.windowId, originId: tab.id, steps, view, tabs: [], port: null, showAt: 0 };
  session = s;
  s.ready = recentTabs(s.windowId).then((tabs) => { s.tabs = tabs; });
  return s;
}

async function start(tab, step) {
  const s = begin(tab, step, 'overlay');
  s.showAt = Date.now() + SHOW_DELAY_MS;
  await s.ready;
  if (session !== s) return;
  if (s.tabs.length < 2) return end(s);

  // 페이지가 키 입력을 받는 상태여야 Ctrl을 떼는 순간을 알 수 있다
  const focused = await chrome.tabs
    .sendMessage(s.originId, { type: 'probe' }, { frameId: 0 })
    .catch(() => false);
  if (session !== s) return;
  if (!focused) return openPopup(s);

  toPage(s, { type: 'show' }); // 로딩은 바로 시작하고, 목록은 showAt이 지나야 그린다
  await sleep(VIEW_TIMEOUT_MS);
  if (session === s && !s.port) {
    toPage(s, { type: 'hide' });
    openPopup(s);
  }
}

function toPage(s, message) {
  chrome.tabs.sendMessage(s.originId, message).catch(() => {});
}

function openPopup(s) {
  s.view = 'popup';
  chrome.action.openPopup({ windowId: s.windowId }).catch((error) => {
    console.warn('Failed to open the switcher:', error);
    end(s);
  });
}

function move(step, source) {
  const s = session;
  // 팝업에서는 한 번의 키 입력이 단축키와 keydown 두 경로로 올 수 있다
  const now = Date.now();
  if (s.lastSource && s.lastSource !== source && now - s.lastMoveAt < 50) return;
  s.lastSource = source;
  s.lastMoveAt = now;
  s.steps += step;
  if (s.port && s.tabs.length) s.port.postMessage({ index: currentIndex(s) });
}

function end(s) {
  if (session === s) session = null;
  if (s.view === 'overlay') toPage(s, { type: 'hide' });
  else s.port?.postMessage({ close: true });
  scheduleCapture(s.windowId);
}

async function commit(s, index) {
  if (session !== s) return;
  session = null;
  await s.ready;
  const target = s.tabs[index ?? currentIndex(s)];
  end(s);
  if (!target || target.id === s.originId) return;
  touch(target.id);
  await chrome.tabs.update(target.id, { active: true }).catch(() => {});
}

chrome.commands.onCommand.addListener(async (command, tab) => {
  const step = command === 'switch-prev' ? -1 : 1;
  if (session) return move(step, 'command');
  tab ??= (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
  if (session) return move(step, 'command');
  if (tab) start(tab, step);
});

chrome.runtime.onMessage.addListener((message, sender) => {
  if (!session || sender.tab?.id !== session.originId) return;
  if (message.type === 'commit') commit(session);
  else if (message.type === 'cancel') end(session);
  else if (message.type === 'move') move(message.step, 'key');
});

chrome.runtime.onConnect.addListener(async (port) => {
  if (port.name !== 'switcher') return;
  const isPopup = !port.sender.tab;
  if (isPopup && !session) {
    // 단축키 없이 툴바 아이콘을 눌러 연 경우
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (!tab) return port.disconnect();
    begin(tab, 1, 'popup');
  }
  const s = session;
  const expected = s && !s.port
    && (isPopup ? s.view === 'popup' : s.view === 'overlay' && port.sender.tab.id === s.originId);
  if (!expected) return port.disconnect(); // 웹페이지가 임의로 넣은 iframe에는 탭 정보를 주지 않는다

  s.port = port;
  port.onDisconnect.addListener(() => { if (session === s) end(s); });
  port.onMessage.addListener((message) => {
    if (session !== s) return;
    if (message.type === 'commit') commit(s, message.index);
    else if (message.type === 'cancel') end(s);
    else if (message.type === 'move') move(message.step, 'key');
  });

  await s.ready;
  const thumbs = await chrome.storage.session.get(s.tabs.map((tab) => thumbKey(tab.id)));
  await sleep(Math.max(0, s.showAt - Date.now()));
  if (session !== s) return;
  port.postMessage({
    index: currentIndex(s),
    items: s.tabs.map((tab) => ({
      title: tab.title || tab.url || chrome.i18n.getMessage('untitled'),
      url: tab.url ?? '',
      thumb: thumbs[thumbKey(tab.id)] ?? null,
    })),
  });
});

// ── 설치 ─────────────────────────────────────────────────────
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  if (reason === 'install') chrome.tabs.create({ url: 'setup.html' });
  // 이미 열려 있던 탭은 새로고침 전까지 content script가 없으므로 직접 넣는다
  for (const tab of await chrome.tabs.query({})) {
    chrome.scripting
      .executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['content.js'] })
      .catch(() => {});
  }
});
