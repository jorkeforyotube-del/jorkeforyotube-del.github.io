# ZZZ 명령어 스튜디오

젠레스 존 제로용 `ctl` 명령어를 고르고 복사하는 로컬 도구입니다. 서버에 접속하거나 명령어를 실행하지 않습니다.

`/zon` 은 같은 캐릭터 화면으로 zigie `1.zon`을 만듭니다. 기준 파일은 `zig-out/bin/1.zon`을 `public/player/1.zon`에 복사한 것입니다. `zig-out/bin`에서 `zigie print-player zigie-storage\players\1.bin --output=1.zon`으로 읽고, 고친 zon은 서버를 끈 뒤 `zigie pack-player 1.zon --output=zigie-storage\players\1.bin`으로 되돌립니다. 손대지 않은 칸과 창고 디스크는 원본을 유지하고, 장착한 W-엔진만 창고에서 빠집니다. 디스크 레벨은 파일에 없고, 부옵션 강화 횟수와 주옵션 종류만 기록됩니다.

## 쓰는 법

브라우저에서는 https://jorkeforyotube-del.github.io/ 로 엽니다. 1.zon 세팅은 https://jorkeforyotube-del.github.io/zon/ 입니다.

로컬에서 고칠 때는 `npm install` 다음 `npm run dev`를 실행하고, 기본 포트 3847로 엽니다.

캐릭터 탭에서 초상을 고른 뒤 돌파, W-엔진, 디스크를 그 캐릭터에게만 넣습니다. 디스크는 구성을 만든 다음 「이 캐릭터 N번에 넣기」를 눌러야 슬롯에 들어갑니다. W-엔진 탭은 엔진 명령만 만들고, 카드의 **누구 전용**은 [가챠베이스](https://zzz.gachabase.net/w-engines) Exclusive와 같은 게임 데이터입니다.

목록을 고치려면 화면 대신 이 파일을 수정합니다.

- `src/data/weapons.ts` — W-엔진 이름, ID, 등급, 특성, `exclusiveId`
- `src/data/agents.ts` — 캐릭터 이름, ID, 초상, 전용 엔진 ID
- `src/lib/disks.ts` — 디스크 세트 이름, 2세트·4세트 효과
- `public/wengines`, `public/agents`, `public/disks` — 아이콘

카프카, 로빈, 선브링어, v3.5.0의 세실리아(1671), 전용 엔진 로스트 펄(14167, Lost Pearl of the Ocean's Heart), 범용 A급 퍼펙트 오디언스(13024, Perfect Audience), v3.5.1의 휴기(1691)와 전용 엔진(14169)은 가챠베이스 베타에서 넣었습니다. 14169의 영어 이름은 텍스트맵에 `...`만 있어 1.zon에도 그 문자로 들어갑니다. 한국어 텍스트맵에 없는 이름이라 카드에 베타가 붙습니다. 3.5.0에는 새 디스크 세트가 없습니다. 나머지 디스크 효과는 한국어 텍스트맵입니다.

## 명령어

디스크, W-엔진, 돌파, 랜덤 디스크의 인자 순서는 기존 스튜디오와 같습니다. S등급 W-엔진 Rarity는 제공된 예시대로 5, A는 4, B는 3으로 채우며 입력칸에서 바로 바꿀 수 있습니다.
