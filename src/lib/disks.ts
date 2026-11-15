export type DiskSet = {
  id: number
  name: string
  image: string
  twoPiece: string
  fourPiece: string
  /** 검색용 별칭. 화면 이름과 다른 베타 표기 */
  alias?: string
  /** 한국어 텍스트맵이 없는 베타 세트 */
  source?: "beta"
}

export const diskSets: DiskSet[] = [
  {
    id: 344,
    name: "3.4 격파 디스크",
    image: "/disks/344.webp",
    twoPiece: "에너지 회복+20%",
    fourPiece: "착용자의 치명타 확률이 50% 이상이면 치명타 피해가 30% 증가하고, 공격으로 주는 그로기 수치가 5% 증가한다. 착용자가 [격파] 특성일 때 [강화 특수 스킬] 또는 [연동기]를 사용하면 파티 전원의 절상 피해가 8% 증가하며 25초 동안 유지된다. 반복 발동 시 지속 시간이 갱신되고, 같은 파티에는 이 효과가 하나만 존재한다.",
    alias: "격파",
    source: "beta",
  },
  {
    id: 343,
    name: "랭크 스텔레",
    image: "/disks/343.webp",
    twoPiece: "방어력+16%",
    fourPiece: "착용자의 치명타 확률이 12% 증가한다. 착용자가 불 속성 절상 피해를 주면 적의 방어력 16%를 무시한다.",
    alias: "선브링어 Rank Stele",
    source: "beta",
  },
  {
    id: 342,
    name: "가시 돋친 장미",
    image: "/disks/342.webp",
    twoPiece: "방어력+16%",
    fourPiece: "착용자가 주는 피해가 15% 증가한다. 착용자의 초기 방어력이 1000/1800pt 이상일 때, 치명타 확률이 8/16% 증가한다.",
  },
  {
    id: 341,
    name: "깃털에 얽힌 맹세",
    image: "/disks/341.webp",
    twoPiece: "이상 마스터리+30pt",
    fourPiece: "착용자가 전장에 진입하거나, 현재 조작 중인 캐릭터로 교체될 시, 버프 효과를 획득한다: 이상 마스터리가 50pt 증가하고, 착용자가 루멘 속성일 경우, 주는 속성 이상 피해가 15% 증가한다. 지속 시간: 15초, 착용자가 조작 중인 캐릭터가 아닐 때, 해당 버프 효과를 항시 보유한다.",
  },
  {
    id: 340,
    name: "새벽녘 여행기",
    image: "/disks/340.webp",
    twoPiece: "에테르 피해+10%",
    fourPiece: "착용자가 에테르 속성 에이전트일 때, 치명타 피해가 30% 증가한다. 착용자가 [강화 특수 스킬] 혹은 [궁극기] 시전 시, 착용자의 공격력이 10% 증가한다. 지속 시간: 30초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 339,
    name: "울부짖는 살롱",
    image: "/disks/339.webp",
    twoPiece: "바람 속성 피해+10%",
    fourPiece: "착용자가 [강화 특수 스킬] 시전 시, 착용자의 이상 마스터리가 25pt 증가한다. 최대 중첩: 2스택, 지속 시간: 40초, 중복 발동 시 지속 시간이 갱신된다. 착용자가 [풍화] 효과 발동 후, 착용자가 주는 피해가 18% 증가한다. 지속 시간: 40초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 338,
    name: "수감자 수기",
    image: "/disks/338.webp",
    twoPiece: "얼음 속성 피해+10%",
    fourPiece: "착용자가 [난개] 발동 시, 착용자의 이상 마스터리가 48pt 증가한다. 지속 시간: 30초, 중복 발동 시 지속 시간이 갱신된다. 착용자가 [빙결] 효과 발동 시, 착용자가 주는 모든 속성 이상 피해, [혼돈] 피해가 16% 증가한다. 지속 시간: 30초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 337,
    name: "이상한 나라의 눈토끼",
    image: "/disks/337.webp",
    twoPiece: "HP+10%",
    fourPiece: "[방어] 캐릭터가 장착 시, 착용자가 [강화 특수 스킬]을 시전하거나 임의의 파티원이 [패링 지원], [회피 지원] 시전 시, 파티 내 모든 캐릭터가 주는 피해가 6% 증가한다. 최대 중첩: 3스택, 지속 시간: 25초, 스택은 순차적으로 감소하고, 획득 혹은 감소 시 지속 시간이 갱신되며, 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 336,
    name: "빛의 아리아",
    image: "/disks/336.webp",
    twoPiece: "에테르 피해+10%",
    fourPiece: "착용자가 [일반 공격]으로 적 명중 시 자신의 이상 마스터리가 36pt 증가한다. 지속 시간: 8초, 중복 발동 시 지속 시간이 갱신된다. 전장 위 적이 그로기 상태에 진입할 시 착용자가 주는 피해가 25% 증가한다. 지속 시간: 18초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 335,
    name: "물빛 노랫소리",
    image: "/disks/335.webp",
    twoPiece: "물리 피해+10%",
    fourPiece: "착용자가 임의의 [에테르 장막] 중에 있을 때 자신의 치명타 확률이 10% 증가하며, [에테르 장막]에서 벗어난 후에도 해당 버프는 유지된다. 지속 시간: 15초. 착용자가 [강공] 캐릭터일 경우, [에테르 장막]을 발동하거나 [에테르 장막]의 지속 시간 연장 시, 자신의 치명타 확률이 10% 증가하고 공격력이 10% 증가한다. 지속 시간: 30초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 334,
    name: "달빛 기사의 칭송",
    image: "/disks/334.webp",
    twoPiece: "에너지 자동 회복+20%",
    fourPiece: "착용자가 [지원] 캐릭터일 때 [강화 특수 스킬] 혹은 [궁극기]를 시전하면 파티 내 모든 캐릭터가 주는 피해가 18% 증가한다. 지속 시간: 25초, 중복 발동 시 지속 시간이 갱신되며, 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 333,
    name: "여명의 꽃",
    image: "/disks/333.webp",
    twoPiece: "[일반 공격]으로 주는 피해+15%",
    fourPiece: "[일반 공격]으로 주는 피해가 20% 증가하며, 착용자가 [강공] 캐릭터일 시 [강화 특수 스킬] 혹은 [궁극기]를 시전하면 [일반 공격]으로 주는 피해가 추가로 20% 증가한다. 지속 시간: 25초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 332,
    name: "산림의 왕",
    image: "/disks/332.webp",
    twoPiece: "공격으로 주는 그로기 수치+6%",
    fourPiece: "착용자가 [격파] 캐릭터일 때 [강화 특수 스킬] 혹은 [콤보 스킬]을 시전하면 파티 내 모든 캐릭터의 치명타 피해가 15% 증가하고, 착용자의 치명타 확률이 50% 이상일 시 치명타 피해가 추가로 15% 증가한다. 지속 시간: 15초, 중복 발동 시 지속 시간이 갱신되며 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 331,
    name: "운규 이야기",
    image: "/disks/331.webp",
    twoPiece: "HP+10%",
    fourPiece: "[강화 특수 스킬], [콤보 스킬], [궁극기] 시전 시 치명타 확률이 4% 증가한다. 최대 중첩: 3스택, 지속 시간: 15초. 중복 발동 시 지속 시간이 갱신되며, 3스택 효과 보유 시 주는 관입 피해가 10% 증가한다.",
  },
  {
    id: 330,
    name: "파에톤의 노래",
    image: "/disks/330.webp",
    twoPiece: "이상 장악력+8%",
    fourPiece: "파티 내 임의의 캐릭터가 [강화 특수 스킬] 시전 시, 착용자의 이상 마스터리가 45pt 증가한다. 지속 시간: 8초. 만약 [강화 특수 스킬]을 시전한 캐릭터가 착용자 본인이 아닐 경우, 착용자가 주는 에테르 피해가 25% 증가한다.",
  },
  {
    id: 329,
    name: "그림자처럼 함께",
    image: "/disks/329.webp",
    twoPiece: "[여진 공격] 및 [대시 공격]으로 주는 피해가 15% 증가한다.",
    fourPiece: "[여진 공격] 혹은 [대시 공격]이 적에게 명중 시, 만약 주는 피해가 착용자의 속성과 일치하면 버프 효과를 1스택 획득한다. 동일한 공격 한 번에 최대 1회 발동한다. 보유한 버프 효과 1스택당 착용자의 공격력이 4% 증가하고, 치명타 확률이 4% 증가한다. 최대 중첩: 3스택, 지속 시간: 15초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 328,
    name: "고요 속의 별",
    image: "/disks/328.webp",
    twoPiece: "공격력+10%",
    fourPiece: "파티 내 임의의 캐릭터가 [빠른 지원]을 통해 전장에 진입할 경우, 파티 내 모든 캐릭터가 [별]을 1스택 획득한다. 최대 중첩: 3스택, 지속 시간: 15초, 중복 발동 시 지속 시간이 갱신되며, [별]을 1스택 보유할 때마다 [빠른 지원]으로 전장에 진입하는 캐릭터가 주는 피해가 8% 증가한다. 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 327,
    name: "나뭇가지 검의 노래",
    image: "/disks/327.webp",
    twoPiece: "치명타 피해+16%",
    fourPiece: "이상 장악력이 115pt 이상일 시 착용자의 치명타 피해가 30% 증가한다. 파티 내 임의의 캐릭터가 적에게 [빙결] 부여 혹은 [쇄빙] 효과 발동 시 착용자의 치명타 확률이 12% 증가한다. 지속 시간: 15초",
  },
  {
    id: 326,
    name: "송곳니 메탈",
    image: "/disks/326.webp",
    twoPiece: "물리 피해+10%",
    fourPiece: "파티 내 임의의 캐릭터가 적에게 [강타] 효과 부여 시 착용자가 타깃에게 주는 피해가 35% 증가한다. 지속 시간: 12초",
  },
  {
    id: 325,
    name: "극지 메탈",
    image: "/disks/325.webp",
    twoPiece: "얼음 속성 피해+10%",
    fourPiece: "[일반 공격] 및 [대시 공격]으로 주는 피해가 20% 증가하며, 파티 내 임의의 캐릭터가 적에게 [빙결] 부여 혹은 [쇄빙] 효과 발동 시, 해당 버프 효과가 추가로 20% 증가한다. 지속 시간: 12초",
  },
  {
    id: 324,
    name: "썬더 메탈",
    image: "/disks/324.webp",
    twoPiece: "전기 속성 피해+10%",
    fourPiece: "전장에 [감전] 상태의 적이 존재할 시 착용자의 공격력이 28% 증가한다.",
  },
  {
    id: 323,
    name: "카오스 메탈",
    image: "/disks/323.webp",
    twoPiece: "에테르 피해+10%",
    fourPiece: "착용자의 치명타 피해가 20% 증가한다. 파티 내 임의의 캐릭터가 [침식] 피해 발동 시, 해당 버프 효과가 추가로 5.5% 증가한다. 최대 중첩: 6스택, 지속 시간: 8초, 중복 발동 시 지속 시간이 갱신된다.",
  },
  {
    id: 322,
    name: "불지옥 메탈",
    image: "/disks/322.webp",
    twoPiece: "불 속성 피해+10%",
    fourPiece: "공격이 [연소] 상태의 적에게 명중 시 착용자의 치명타 확률이 28% 증가한다. 지속 시간: 8초",
  },
  {
    id: 319,
    name: "원시 펑크",
    image: "/disks/319.webp",
    twoPiece: "부여하는 실드량+15%",
    fourPiece: "파티 내 임의의 캐릭터가 [패링 지원] 혹은 [회피 지원] 시전 시 파티 내 모든 캐릭터가 주는 피해가 15% 증가한다. 지속 시간: 10초, 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 318,
    name: "카오스 재즈",
    image: "/disks/318.webp",
    twoPiece: "이상 마스터리+30pt",
    fourPiece: "불 속성 피해 및 전기 속성 피해가 15% 증가한다. 대기 캐릭터일 시 [강화 특수 스킬] 및 [지원 공격]으로 주는 피해가 20% 증가하며, 전장에 교체 투입된 후 해당 버프 효과는 여전히 5초 동안 지속된다. 해당 지속 효과는 7.5초 동안 최대 1회 발동된다.",
  },
  {
    id: 316,
    name: "스윙 재즈",
    image: "/disks/316.webp",
    twoPiece: "에너지 자동 회복+20%",
    fourPiece: "[콤보 스킬] 혹은 [궁극기] 시전 시 파티 내 모든 캐릭터가 주는 피해가 15% 증가한다. 지속 시간: 12초, 이름이 같은 패시브 효과끼리 중첩되지 않는다.",
  },
  {
    id: 315,
    name: "소울 록",
    image: "/disks/315.webp",
    twoPiece: "방어력+16%",
    fourPiece: "적의 공격을 받아 HP가 줄어들 시 착용자가 받는 피해가 40% 감소한다. 지속 시간: 2.5초, 15초 동안 최대 1회 발동한다.",
  },
  {
    id: 314,
    name: "호르몬 펑크",
    image: "/disks/314.webp",
    twoPiece: "공격력+10%",
    fourPiece: "교전 상태에서의 현재 조작 중인 캐릭터가 될 시, 착용자의 공격력이 25% 증가한다. 지속 시간: 10초, 20초 동안 최대 1회 발동한다.",
  },
  {
    id: 313,
    name: "자유의 블루스",
    image: "/disks/313.webp",
    twoPiece: "이상 마스터리+30pt",
    fourPiece: "[강화 특수 스킬]이 적에게 명중 시 착용자의 속성 타입에 따라 타깃의 상응하는 속성 이상 축적 저항이 20% 감소한다. 지속 시간: 8초, 동일한 속성 타입의 효과는 중첩되지 않는다.",
  },
  {
    id: 312,
    name: "쇼크스타 디스코",
    image: "/disks/312.webp",
    twoPiece: "충격력+6%",
    fourPiece: "[일반 공격], [대시 공격], [회피 반격]이 주요 공격 타깃에게 주는 그로기 수치가 20% 증가한다.",
  },
  {
    id: 311,
    name: "복어 일렉트로",
    image: "/disks/311.webp",
    twoPiece: "관통률+8%",
    fourPiece: "[궁극기]로 주는 피해가 20% 증가한다. [궁극기] 시전 시 착용자의 공격력이 15% 증가한다. 지속 시간: 12초",
  },
  {
    id: 310,
    name: "딱따구리 일렉트로",
    image: "/disks/310.webp",
    twoPiece: "치명타 확률+8%",
    fourPiece: "[일반 공격], [회피 반격] 혹은 [강화 특수 스킬]이 적에게 명중하고 치명타 발동 시 착용자에게 각각 1스택의 버프 효과를 제공하며 버프 효과 스택당 착용자의 공격력이 9% 증가한다. 지속 시간: 6초, 각 스킬의 지속 시간은 따로 계산된다.",
  },
]

/** name, stat id, S main base, sub base, slots that can roll the main stat */
export type DiskStat = {
  name: string
  id: string
  main: number | null
  sub: number | null
  slots: number[]
}

export const diskStats: DiskStat[] = [
  { name: "HP", id: "11103", main: 550, sub: 112, slots: [1] },
  { name: "ATK", id: "12103", main: 79, sub: 19, slots: [2] },
  { name: "DEF", id: "13103", main: 46, sub: 15, slots: [3] },
  { name: "HP%", id: "11102", main: 750, sub: 300, slots: [4, 5, 6] },
  { name: "ATK%", id: "12102", main: 750, sub: 300, slots: [4, 5, 6] },
  { name: "DEF%", id: "13102", main: 1200, sub: 480, slots: [4, 5, 6] },
  { name: "관통 수치 (PEN)", id: "23203", main: null, sub: 9, slots: [] },
  { name: "관통률 (PEN%)", id: "23103", main: 600, sub: null, slots: [5] },
  { name: "이상 장악 (AM)", id: "31402", main: 750, sub: null, slots: [6] },
  { name: "이상 마스터리 (AP)", id: "31203", main: 23, sub: 9, slots: [4] },
  { name: "치명타 피해 (CDMG)", id: "21103", main: 1200, sub: 480, slots: [4] },
  { name: "치명타 확률 (CR)", id: "20103", main: 600, sub: 240, slots: [4] },
  { name: "에너지 회복 (ER)", id: "30502", main: 1500, sub: null, slots: [6] },
  { name: "충격력 (Impact)", id: "12202", main: 450, sub: null, slots: [6] },
  { name: "전기 피해", id: "31803", main: 750, sub: null, slots: [5] },
  { name: "에테르 피해", id: "31903", main: 750, sub: null, slots: [5] },
  { name: "화염 피해", id: "31603", main: 750, sub: null, slots: [5] },
  { name: "얼음 피해", id: "31703", main: 750, sub: null, slots: [5] },
  { name: "물리 피해", id: "31503", main: 750, sub: null, slots: [5] },
  { name: "바람 피해", id: "32303", main: 750, sub: null, slots: [5] },
]

export const percentMainIndexes = new Set([0, 1, 2, 9])
export const percentSubIndexes = new Set([3, 4, 5, 10, 11])

export function mainOptions(slot: number) {
  return diskStats
    .map((stat, index) => ({ stat, index }))
    .filter(({ stat }) => stat.slots.includes(slot))
}

export function formatMain(index: number, level: number) {
  const base = diskStats[index].main ?? 0
  const raw = base * (1 + level / 5)
  const percent = !percentMainIndexes.has(index)
  const display = percent
    ? `${Number((raw / 100).toFixed(2))}%`
    : String(Number(raw.toFixed(1)))
  const endpoint = level === 0 || level === 15
  return {
    display: endpoint ? display : `${display} (추정)`,
    note: endpoint
      ? "공개 S등급 최소·최대 수치와 일치"
      : "기본값 × (1 + 레벨 × 0.2)로 보간한 참고값. 레벨별 원본 테이블·반올림 미확인.",
  }
}

export function formatSub(index: number, adds: number) {
  const base = diskStats[index].sub ?? 0
  const total = base * (adds + 1)
  const percent = percentSubIndexes.has(index)
  const note =
    `${base} × ${adds + 1}` +
    (percent ? ` = ${Number((total / 100).toFixed(2))}%` : "")
  return { base, total, addValue: adds + 1, note }
}
