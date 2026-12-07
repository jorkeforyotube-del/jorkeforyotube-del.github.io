/** Lv.60 최대 돌파 + 코어 F. 가챠베이스 에이전트 상단 스탯과 맞춘 값. W-엔진은 빠진다. */
export type BaseStat = {
  id: number
  hp: number
  atk: number
  def: number
  impact: number
  cr: number
  cd: number
  am: number
  ap: number
  er: number
  penPct: number
  hpPct: number
  atkPct: number
}

export const baseStats: Record<number, BaseStat> = {
  // 휴기. v3.5.1 가챠베이스 상단. 공격력 880, 방어력 437.
  1691: { id: 1691, hp: 8250, atk: 880, def: 437, impact: 93, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 세실리아. v3.5.0 가챠베이스 상단. Anomaly Mastery 93, Anomaly Proficiency 92.
  1671: { id: 1671, hp: 8609, atk: 758, def: 594, impact: 83, cr: 19.4, cd: 50.0, am: 93, ap: 92, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 피닉스
  1641: { id: 1641, hp: 7673, atk: 872, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 152, ap: 118, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 세베리안
  1631: { id: 1631, hp: 7826, atk: 933, def: 606, impact: 94, cr: 5.0, cd: 78.8, am: 91, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 록시
  1621: { id: 1621, hp: 8418, atk: 741, def: 641, impact: 100, cr: 19.4, cd: 50.0, am: 110, ap: 63, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 클라렛
  1611: { id: 1611, hp: 5651, atk: 626, def: 441, impact: 93, cr: 33.8, cd: 50.0, am: 80, ap: 79, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 시그리드
  1591: { id: 1591, hp: 7788, atk: 938, def: 606, impact: 93, cr: 19.4, cd: 50.0, am: 92, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 레미엘
  1581: { id: 1581, hp: 7482, atk: 823, def: 600, impact: 83, cr: 5.0, cd: 50.0, am: 115, ap: 170, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 노르마
  1571: { id: 1571, hp: 7799, atk: 762, def: 582, impact: 106, cr: 19.4, cd: 50.0, am: 99, ap: 98, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 벨리나
  1561: { id: 1561, hp: 7788, atk: 872, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 112, ap: 165, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 피로이스
  1551: { id: 1551, hp: 7673, atk: 924, def: 612, impact: 94, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 프로미아
  1541: { id: 1541, hp: 7788, atk: 872, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 148, ap: 114, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 스타라이트·빌리
  1531: { id: 1531, hp: 8497, atk: 859, def: 445, impact: 95, cr: 19.4, cd: 50.0, am: 90, ap: 89, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 시시아
  1521: { id: 1521, hp: 7673, atk: 938, def: 606, impact: 93, cr: 5.0, cd: 50.0, am: 94, ap: 93, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 남궁우
  1511: { id: 1511, hp: 8373, atk: 746, def: 622, impact: 120, cr: 5.0, cd: 50.0, am: 126, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 아리아
  1501: { id: 1501, hp: 7749, atk: 863, def: 619, impact: 87, cr: 5.0, cd: 50.0, am: 151, ap: 116, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 수나
  1491: { id: 1491, hp: 8477, atk: 750, def: 600, impact: 98, cr: 5.0, cd: 50.0, am: 96, ap: 95, er: 1.2, penPct: 0, hpPct: 0, atkPct: 21.0 },
  // 다이아린
  1481: { id: 1481, hp: 8250, atk: 758, def: 612, impact: 110, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 반악
  1471: { id: 1471, hp: 8497, atk: 859, def: 445, impact: 95, cr: 19.4, cd: 50.0, am: 90, ap: 89, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 「시드」
  1461: { id: 1461, hp: 7673, atk: 929, def: 612, impact: 93, cr: 5.0, cd: 78.8, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 루시아
  1451: { id: 1451, hp: 8477, atk: 758, def: 594, impact: 83, cr: 5.0, cd: 50.0, am: 96, ap: 95, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 마나토
  1441: { id: 1441, hp: 7724, atk: 755, def: 443, impact: 95, cr: 5.0, cd: 50.0, am: 87, ap: 90, er: 1.2, penPct: 0, hpPct: 18.0, atkPct: 0 },
  // 엽빛나
  1431: { id: 1431, hp: 7673, atk: 938, def: 606, impact: 83, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 반인호
  1421: { id: 1421, hp: 8453, atk: 661, def: 712, impact: 94, cr: 5.0, cd: 50.0, am: 91, ap: 90, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 유즈하
  1411: { id: 1411, hp: 8829, atk: 758, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 124, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 앨리스
  1401: { id: 1401, hp: 7673, atk: 880, def: 606, impact: 86, cr: 5.0, cd: 50.0, am: 142, ap: 118, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 귤복복
  1391: { id: 1391, hp: 8250, atk: 765, def: 597, impact: 118, cr: 19.4, cd: 50.0, am: 93, ap: 96, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 0호·엔비
  1381: { id: 1381, hp: 7673, atk: 929, def: 612, impact: 93, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 의현
  1371: { id: 1371, hp: 8373, atk: 872, def: 441, impact: 93, cr: 19.4, cd: 50.0, am: 92, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 「트리거」
  1361: { id: 1361, hp: 7923, atk: 750, def: 600, impact: 131, cr: 5.0, cd: 50.0, am: 96, ap: 95, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 펄크라
  1351: { id: 1351, hp: 7612, atk: 665, def: 606, impact: 136, cr: 5.0, cd: 50.0, am: 92, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 자오
  1341: { id: 1341, hp: 9117, atk: 765, def: 701, impact: 93, cr: 5.0, cd: 50.0, am: 93, ap: 96, er: 1.2, penPct: 0, hpPct: 18.0, atkPct: 0 },
  // 비비안
  1331: { id: 1331, hp: 7673, atk: 880, def: 606, impact: 86, cr: 5.0, cd: 50.0, am: 144, ap: 118, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 이블린
  1321: { id: 1321, hp: 7788, atk: 929, def: 612, impact: 93, cr: 19.4, cd: 50.0, am: 92, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 아스트라
  1311: { id: 1311, hp: 8609, atk: 715, def: 600, impact: 83, cr: 5.0, cd: 50.0, am: 93, ap: 92, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 오피&「도깨비불」
  1301: { id: 1301, hp: 7788, atk: 929, def: 612, impact: 93, cr: 5.0, cd: 50.0, am: 92, ap: 90, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 휴고
  1291: { id: 1291, hp: 7940, atk: 919, def: 616, impact: 95, cr: 19.4, cd: 50.0, am: 86, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 파이퍼
  1281: { id: 1281, hp: 6976, atk: 758, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 116, ap: 118, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 세스
  1271: { id: 1271, hp: 8701, atk: 643, def: 746, impact: 94, cr: 5.0, cd: 50.0, am: 86, ap: 90, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 제인
  1261: { id: 1261, hp: 7788, atk: 880, def: 606, impact: 86, cr: 5.0, cd: 50.0, am: 148, ap: 114, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 청의
  1251: { id: 1251, hp: 8250, atk: 758, def: 612, impact: 136, cr: 5.0, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 주연
  1241: { id: 1241, hp: 7482, atk: 919, def: 600, impact: 90, cr: 5.0, cd: 78.8, am: 93, ap: 92, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 야나기
  1221: { id: 1221, hp: 7788, atk: 872, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 148, ap: 114, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 리나
  1211: { id: 1211, hp: 8609, atk: 717, def: 600, impact: 83, cr: 5.0, cd: 50.0, am: 93, ap: 92, er: 1.2, penPct: 14.4, hpPct: 0, atkPct: 0 },
  // 하루마사
  1201: { id: 1201, hp: 7405, atk: 915, def: 600, impact: 90, cr: 19.4, cd: 50.0, am: 80, ap: 95, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 엘렌
  1191: { id: 1191, hp: 7673, atk: 938, def: 606, impact: 93, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 그레이스
  1181: { id: 1181, hp: 7482, atk: 825, def: 600, impact: 83, cr: 5.0, cd: 50.0, am: 151, ap: 116, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 버니스
  1171: { id: 1171, hp: 7368, atk: 863, def: 600, impact: 83, cr: 5.0, cd: 50.0, am: 118, ap: 120, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 라이터
  1161: { id: 1161, hp: 8253, atk: 797, def: 612, impact: 137, cr: 5.0, cd: 50.0, am: 91, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 루시
  1151: { id: 1151, hp: 8025, atk: 658, def: 612, impact: 86, cr: 5.0, cd: 50.0, am: 94, ap: 93, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 리카온
  1141: { id: 1141, hp: 8416, atk: 728, def: 606, impact: 137, cr: 5.0, cd: 50.0, am: 91, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 소우카쿠
  1131: { id: 1131, hp: 8025, atk: 665, def: 597, impact: 86, cr: 5.0, cd: 50.0, am: 93, ap: 96, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 벤
  1121: { id: 1121, hp: 8577, atk: 653, def: 724, impact: 95, cr: 5.0, cd: 50.0, am: 86, ap: 90, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 앤톤
  1111: { id: 1111, hp: 7219, atk: 791, def: 622, impact: 95, cr: 19.4, cd: 50.0, am: 86, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 콜레다
  1101: { id: 1101, hp: 8127, atk: 735, def: 594, impact: 134, cr: 5.0, cd: 50.0, am: 97, ap: 96, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 미야비
  1091: { id: 1091, hp: 7673, atk: 880, def: 606, impact: 86, cr: 5.0, cd: 50.0, am: 116, ap: 238, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 빌리
  1081: { id: 1081, hp: 6907, atk: 787, def: 606, impact: 91, cr: 19.4, cd: 50.0, am: 92, ap: 91, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 카이사르
  1071: { id: 1071, hp: 9526, atk: 711, def: 753, impact: 123, cr: 5.0, cd: 50.0, am: 87, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 코린
  1061: { id: 1061, hp: 6976, atk: 807, def: 604, impact: 93, cr: 5.0, cd: 78.8, am: 93, ap: 96, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 이드하리
  1051: { id: 1051, hp: 8497, atk: 859, def: 448, impact: 95, cr: 19.4, cd: 50.0, am: 87, ap: 90, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 「11호」
  1041: { id: 1041, hp: 7673, atk: 888, def: 612, impact: 93, cr: 19.4, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 니콜
  1031: { id: 1031, hp: 8145, atk: 649, def: 622, impact: 88, cr: 5.0, cd: 50.0, am: 90, ap: 93, er: 1.56, penPct: 0, hpPct: 0, atkPct: 0 },
  // 네코마타
  1021: { id: 1021, hp: 7560, atk: 910, def: 587, impact: 92, cr: 19.4, cd: 50.0, am: 97, ap: 96, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
  // 엔비
  1011: { id: 1011, hp: 7500, atk: 658, def: 612, impact: 136, cr: 5.0, cd: 50.0, am: 94, ap: 93, er: 1.2, penPct: 0, hpPct: 0, atkPct: 0 },
}
