<p align="center">
  <img src="extension/icons/128.png" width="96" alt="">
</p>

<h1 align="center">최근 탭 전환기 · Recent Tab Switcher</h1>

<p align="center">
  <a href="https://www.pinkmandarin.com">PinkMandarin(핑크만다린)</a>이 만든 Chrome 확장 프로그램<br>
  <a href="#한국어">한국어</a> · <a href="#english">English</a>
</p>

<p align="center">
  <a href="https://github.com/sponsors/bgcho98"><img src="https://img.shields.io/badge/Sponsor-GitHub%20Sponsors-ea4aaa?logo=githubsponsors&logoColor=white" alt="GitHub Sponsors"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT License"></a>
</p>

![최근에 쓴 탭 5개를 미리보기로 보여주는 화면](docs/images/ko-2.png)

## 한국어

`Ctrl+Tab`을 누르면 최근에 쓴 탭 5개가 미리보기로 뜹니다. `Ctrl`을 누른 채 `Tab`으로 고르고, `Ctrl`을 떼면 그 탭으로 이동합니다.

### 사용법

| 동작 | 키 |
| --- | --- |
| 다음 탭 선택 | `Ctrl`을 누른 채 `Tab` |
| 이전 탭 선택 | `Ctrl`을 누른 채 `Shift+Tab` |
| 선택한 탭으로 이동 | `Ctrl`을 뗀다 |
| 바로 전 탭으로 이동 | `Ctrl+Tab`을 짧게 눌렀다 뗀다 |
| 취소 | `Esc` 또는 선택 창 바깥 클릭 |

마우스로 탭을 클릭해도 이동합니다.

### 설치

1. 이 저장소를 내려받습니다. **Code > Download ZIP**을 누르고 압축을 풉니다.
2. Chrome에서 `chrome://extensions`를 열고 **개발자 모드**를 켭니다.
3. **압축해제된 확장 프로그램을 로드합니다**를 누르고 `extension` 폴더를 고릅니다.
4. 자동으로 열리는 설정 페이지의 안내대로 `Ctrl+Tab`을 연결합니다.

Chrome 127 이상이 필요합니다.

### Ctrl+Tab을 따로 연결하는 이유

Chrome 설정 화면은 `Ctrl+Tab` 지정을 막습니다. 그래서 단축키 설정 화면의 개발자 도구 Console에서 명령을 한 번 실행해야 합니다. 명령은 설정 페이지에서 복사할 수 있고, 이 확장의 단축키 두 개만 바꿉니다.

이 방법은 Chrome의 비공식 기능을 씁니다. Chrome 업데이트로 막힐 수 있습니다. 연결하지 않아도 기본 단축키로 쓸 수 있습니다.

| 운영체제 | 기본 단축키 |
| --- | --- |
| macOS | `Ctrl+Q` |
| Windows, Linux | `Alt+Q` |

### 알아둘 점

- `chrome://` 페이지나 주소창에 커서가 있을 때는 선택 창이 툴바 쪽에 뜹니다. 키를 아주 빨리 떼면 창이 남을 수 있습니다. `Enter`로 이동하거나 `Esc`로 닫습니다.
- 한 번 열어 본 탭만 화면 미리보기가 나옵니다. 나머지는 사이트 아이콘으로 나옵니다.
- 현재 창의 탭만 보여줍니다.

### 개인정보

탭 제목, 주소, 미리보기 화면은 기기의 메모리에서만 처리합니다. 디스크에 저장하지 않고 외부로 보내지 않습니다. 자세한 내용은 [개인정보처리방침](https://www.pinkmandarin.com/recent-tab-switcher/privacy.html)에 있습니다.

| 권한 | 쓰는 곳 |
| --- | --- |
| 모든 사이트 | 미리보기 캡처, 페이지 위에 선택 창 표시, `Ctrl`을 떼는 순간 감지 |
| `tabs` | 탭 제목과 주소 표시, 탭 이동 |
| `storage` | 최근 사용 순서와 미리보기를 메모리에 보관 |
| `scripting` | 설치할 때 이미 열려 있던 탭에 적용 |
| `favicon` | 사이트 아이콘 표시 |

### 후원

이 확장이 도움이 됐다면 [GitHub Sponsors](https://github.com/sponsors/bgcho98)나 [Ko-fi](https://ko-fi.com/pinkmandarin)로 후원해 주세요. 유지보수와 새 기능 개발에 쓰입니다.

### 문의

- 버그와 제안: [GitHub Issues](https://github.com/bgcho98/chrome_tab_switch/issues)
- 이메일: [help@pinkmandarin.com](mailto:help@pinkmandarin.com)

---

## English

Press `Ctrl+Tab` to see your 5 most recent tabs with previews. Keep holding `Ctrl` and press `Tab` to choose one, then release `Ctrl` to switch to it.

![Five most recent tabs shown with previews](docs/images/en-2.png)

### Usage

| Action | Keys |
| --- | --- |
| Select next tab | Hold `Ctrl`, press `Tab` |
| Select previous tab | Hold `Ctrl`, press `Shift+Tab` |
| Switch to the selected tab | Release `Ctrl` |
| Jump to the previous tab | Tap `Ctrl+Tab` quickly |
| Cancel | `Esc`, or click outside the switcher |

You can also click a tab.

### Install

1. Download this repository with **Code > Download ZIP** and unzip it.
2. Open `chrome://extensions` in Chrome and turn on **Developer mode**.
3. Click **Load unpacked** and choose the `extension` folder.
4. Follow the setup page that opens to connect `Ctrl+Tab`.

Requires Chrome 127 or later.

### Why Ctrl+Tab needs a separate step

Chrome does not let you assign `Ctrl+Tab` in its settings. You need to run a command once in the DevTools Console of the shortcut settings page. Copy the command from the setup page. It changes only the two shortcuts of this extension.

This relies on an unofficial Chrome feature, so a Chrome update may break it. Without it, you can use the default shortcut: `Ctrl+Q` on macOS, `Alt+Q` on Windows and Linux.

### Good to know

- On `chrome://` pages, or when the address bar has focus, the switcher opens near the toolbar. If you release the keys very quickly it may stay open. Press `Enter` to switch or `Esc` to close it.
- Only tabs you have visited show a preview. Others show the site icon.
- Only tabs in the current window are listed.

### Privacy

Tab titles, addresses, and previews are processed in memory on your device. Nothing is written to disk or sent anywhere. See the [privacy policy](https://www.pinkmandarin.com/recent-tab-switcher/privacy.html).

### Support

If this extension helps you, please consider supporting it through [GitHub Sponsors](https://github.com/sponsors/bgcho98) or [Ko-fi](https://ko-fi.com/pinkmandarin).

### Contact

- Bugs and ideas: [GitHub Issues](https://github.com/bgcho98/chrome_tab_switch/issues)
- Email: [help@pinkmandarin.com](mailto:help@pinkmandarin.com)

## License

[MIT](LICENSE) © 2026 [PinkMandarin](https://www.pinkmandarin.com)
