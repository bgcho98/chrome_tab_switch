(() => {
  const alive = () => Boolean(globalThis.chrome?.runtime?.id);
  if (globalThis.__recentTabSwitcher?.()) return;
  globalThis.__recentTabSwitcher = alive;

  const isTop = window === window.top;
  let open = false;
  let host = null;

  const send = (message) => {
    if (alive()) chrome.runtime.sendMessage(message).catch(() => {});
  };

  function show() {
    open = true;
    if (!isTop || host) return;
    host = document.createElement('div');
    host.popover = 'manual'; // 최상위 레이어에 올려 모달·전체 화면 위에도 보이게 한다
    host.style.cssText = 'all:initial!important;position:fixed!important;inset:0!important;'
      + 'width:100vw!important;height:100vh!important;border:0!important;padding:0!important;'
      + 'margin:0!important;background:transparent!important;z-index:2147483647!important;'
      + 'max-width:none!important;max-height:none!important;overflow:hidden!important';
    const frame = document.createElement('iframe');
    frame.credentialless = true; // 교차 출처 격리(COEP) 페이지에서도 뜨게 한다
    frame.src = chrome.runtime.getURL('switcher.html');
    // 문서와 iframe의 color-scheme이 다르면 배경이 불투명해진다
    frame.style.cssText = 'width:100%;height:100%;border:0;display:block;'
      + 'background:transparent;color-scheme:dark';
    host.attachShadow({ mode: 'closed' }).append(frame);
    document.documentElement.append(host);
    host.showPopover?.();
  }

  function hide() {
    open = false;
    host?.remove();
    host = null;
  }

  chrome.runtime.onMessage.addListener((message, _sender, respond) => {
    if (message.type === 'probe') respond(document.hasFocus());
    else if (message.type === 'show') show();
    else if (message.type === 'hide') hide();
  });

  // 창이 뜨기 전에 Ctrl을 뗀 경우도 잡아야 하므로 open 여부와 관계없이 알린다
  window.addEventListener('keyup', (event) => {
    if (event.key === 'Control' || event.key === 'Alt') send({ type: 'commit' });
  }, true);

  window.addEventListener('keydown', (event) => {
    if (!open) return;
    const action = {
      Escape: { type: 'cancel' },
      Enter: { type: 'commit' },
      ArrowRight: { type: 'move', step: 1 },
      ArrowLeft: { type: 'move', step: -1 },
    }[event.key];
    if (!action) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    send(action);
  }, true);

  window.addEventListener('blur', () => {
    setTimeout(() => {
      if (open && isTop && !document.hasFocus()) send({ type: 'cancel' });
    });
  });
})();
