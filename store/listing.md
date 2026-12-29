# Chrome Web Store 등록 정보

업로드 파일은 `store/build.sh`로 만든다. 결과는 `dist/`에 생긴다.

| 항목 | 값 |
| --- | --- |
| 카테고리 | 도구 (Tools) |
| 기본 언어 | English, 한국어 추가 |
| 홈페이지 | https://www.pinkmandarin.com/recent-tab-switcher/ |
| 지원 URL | https://github.com/bgcho98/chrome_tab_switch/issues |
| 개인정보처리방침 | https://www.pinkmandarin.com/recent-tab-switcher/privacy.html |
| 스크린샷 | `docs/images/ko-1.png` ~ `ko-3.png`, `en-1.png` ~ `en-3.png` (1280x800) |
| 작은 프로모션 이미지 | `store/promo-440x280.png` |

## 설명 (한국어)

Ctrl+Tab을 누르면 최근에 쓴 탭 5개가 미리보기로 뜹니다. Ctrl을 누른 채 Tab으로 고르고, Ctrl을 떼면 이동합니다.

• 최근에 쓴 순서대로 표시
• 화면 미리보기로 탭 구분
• 짧게 누르면 바로 전 탭으로 이동
• Esc로 취소, 마우스 클릭으로 선택
• 데이터를 디스크에 저장하거나 외부로 보내지 않음

Chrome 설정 화면에서는 Ctrl+Tab을 지정할 수 없습니다. 설치 후 열리는 안내에 따라 명령을 한 번 실행하면 연결됩니다. 연결하지 않아도 기본 단축키(Mac은 Ctrl+Q, Windows는 Alt+Q)로 쓸 수 있습니다.

소스 코드: https://github.com/bgcho98/chrome_tab_switch

## Description (English)

Press Ctrl+Tab to see your 5 most recent tabs with previews. Keep holding Ctrl and press Tab to choose, then release Ctrl to switch.

• Tabs listed in most recently used order
• Page previews to tell tabs apart
• Tap quickly to jump to the previous tab
• Esc to cancel, or click to choose
• Nothing is written to disk or sent anywhere

Chrome does not let you assign Ctrl+Tab in its settings. After installing, follow the setup page and run a command once to connect it. Without it, you can use the default shortcut (Ctrl+Q on Mac, Alt+Q on Windows).

Source code: https://github.com/bgcho98/chrome_tab_switch

## Privacy 탭

**Single purpose**

Lets the user switch between recently used tabs with the keyboard, using a preview of each tab.

**권한 사유**

- `tabs`: Reads the title and URL of open tabs to list them in the switcher, and activates the tab the user selects.
- `storage`: Keeps the recently used order and tab previews in chrome.storage.session, which is held in memory and cleared when the browser closes.
- `scripting`: Injects the switcher content script into tabs that were already open when the extension was installed, so it works without reloading them.
- `favicon`: Shows the site icon next to each tab title.
- Host permission `<all_urls>`: The switcher must work on whichever page the user is viewing. It is needed to capture a preview of the visible tab (captureVisibleTab), draw the switcher over the page, and detect when the user releases the Ctrl key.

**Remote code**: No. All code is in the package.

**데이터 사용**: 탭 주소·제목(Web history)과 화면 미리보기(Website content)를 기기 안에서 처리한다. 개발자에게 전송하지 않는다.

**심사용 안내 (Test instructions)**

Open three or more websites in one window. Hold Ctrl and press Q on macOS, or hold Alt and press Q on Windows. The switcher appears. Press Q again to move the selection, then release the modifier key to switch. No account is needed.
