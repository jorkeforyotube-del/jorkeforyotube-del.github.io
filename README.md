# ZZZ 명령어 스튜디오

젠레스 존 제로용 `ctl` 명령어를 고르고 복사하는 로컬 도구입니다. 서버에 접속하거나 명령어를 실행하지 않습니다.

## 쓰는 법

1. `npm install`
2. `npm run dev`
3. 브라우저에서 개발 서버 주소를 엽니다. 기본 포트는 3847입니다.

W-엔진 탭에서 아이콘을 누르면 무기 ID와 Rarity가 채워집니다. 카드의 **누구 전용**은 [가챠베이스](https://zzz.gachabase.net/w-engines) Exclusive와 같은 게임 데이터입니다. 돌파 탭에서는 초상으로 캐릭터 ID를 고릅니다.

목록을 고치려면 화면 대신 이 파일을 수정합니다.

- `src/data/weapons.ts` — W-엔진 이름, ID, 등급, 특성, `exclusiveId`
- `src/data/agents.ts` — 캐릭터 이름, ID, 초상, 전용 엔진 ID
- `public/wengines`, `public/agents` — 아이콘

## 명령어

디스크, W-엔진, 돌파, 랜덤 디스크의 인자 순서는 기존 스튜디오와 같습니다. S등급 W-엔진 Rarity는 제공된 예시대로 5, A는 4, B는 3으로 채우며 입력칸에서 바로 바꿀 수 있습니다.
