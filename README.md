# POISE — 웹 쇼잉

[Figma 쇼잉](https://www.figma.com/design/EDGzlHReThcZsCG9cQ7H68?node-id=560-10636)을 기준으로 구성한 1920px 웹 프레젠테이션입니다. 화면 폭에 맞춰 전체를 비율대로 표시합니다.

- `assets/js/data.js`에서 쇼잉의 본문과 위치를 관리합니다.
- `assets/js/main.js`에서 스크롤 장면, 카드 모션, 기록과 익히기 앱 화면을 관리합니다.
- `assets/showing/`에 최신 Figma 프레임의 개별 이미지와 아이콘이 있습니다.
- `assets/bg/`, `assets/ui/`, `assets/app/`, `assets/video/`에 기존 배경과 프로토타입 리소스가 있습니다.

## 미리보기와 GitHub Pages

미리보기는 폴더를 그대로 유지한 채 `index.html`을 브라우저에서 열면 됩니다. 별도 빌드가 필요 없습니다.

GitHub Pages에 반영할 때는 저장소의 `main` 브랜치 루트에서 `index.html`, `assets/`, `.nojekyll`의 경로를 유지합니다.
