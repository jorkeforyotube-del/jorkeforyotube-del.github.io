export type DiskSet = { id: number; name: string }

export const diskSets: DiskSet[] = [
  { id: 344, name: "3.4 격파 디스크" },
  { id: 343, name: "선브링어 디스크" },
  { id: 342, name: "가시 돋친 장미" },
  { id: 341, name: "깃털에 얽힌 맹세" },
  { id: 340, name: "새벽녘 여행기" },
  { id: 339, name: "울부짖는 살롱" },
  { id: 338, name: "수감자 수기" },
  { id: 337, name: "이상한 나라의 눈토끼" },
  { id: 336, name: "빛의 아리아" },
  { id: 335, name: "물빛 노랫소리" },
  { id: 334, name: "달빛 기사의 칭송" },
  { id: 333, name: "여명의 꽃" },
  { id: 332, name: "산림의 왕" },
  { id: 331, name: "운규 이야기" },
  { id: 330, name: "파에톤의 노래" },
  { id: 329, name: "그림자처럼 함께" },
  { id: 328, name: "고요 속의 별" },
  { id: 327, name: "나뭇가지 검의 노래" },
  { id: 326, name: "송곳니 메탈" },
  { id: 325, name: "극지 메탈" },
  { id: 324, name: "썬더 메탈" },
  { id: 323, name: "카오스 메탈" },
  { id: 322, name: "불지옥 메탈" },
  { id: 319, name: "원시 펑크" },
  { id: 318, name: "카오스 재즈" },
  { id: 316, name: "스윙 재즈" },
  { id: 315, name: "소울 록" },
  { id: 314, name: "호르몬 펑크" },
  { id: 313, name: "자유의 블루스" },
  { id: 312, name: "쇼크스타 디스코" },
  { id: 311, name: "복어 일렉트로" },
  { id: 310, name: "딱따구리 일렉트로" },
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
