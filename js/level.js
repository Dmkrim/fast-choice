/* TEST 1: one run on Corner Street. Only data, no rules and no pictures.
   Rows: one letter for each lane. c crate, b barrier, p puddle (jump), l ladder, s cloth sign (slide), X high boxes (change lane), - free */
export const LEVEL = {
  name: 'Corner Street', finish: 446, goal: 165, price: 3, stock: 8, max: 16, speed: 6, sprint: 7, sprintAt: 388,
  dec: [
    { id: 'where', z: 62, lock: 92, end: 94, hz: 80, text: 'Who is hungry?', opt: [['crowd', 'Big crowd'], ['open', 'Open road'], ['office', 'Office lunch']] },
    { id: 'carry', z: 148, lock: 153, end: 226, hz: 88, text: 'Dark clouds ahead!', opt: [['umb', 'Umbrellas'], ['ice', 'Ice cream'], ['soup', 'Hot soup']] },
    { id: 'offer', z: 236, lock: 241, end: 250, hz: 999, text: 'Yes or no?', opt: [['watch', 'Gold watches'], ['no', 'No, thanks'], ['bread', 'Fresh bread']] },
    { id: 'price', z: 306, lock: 311, end: 352, hz: 999, text: 'Which price?', opt: [['p2', '$2'], ['p4', '$4'], ['p5', '$5']] },
    { id: 'first', z: 380, lock: 384, end: 396, hz: 999, text: 'What first?', opt: [['water', 'Water'], ['phone', 'Phone'], ['money', 'Money bag']] }
  ],
  rows: [[22, '-c-'], [34, '-X-'], [48, 'c-b'], [102, '-p-'], [116, 'b-c'], [142, '-l-'], [168, 'pcp'], [178, 'l-X'], [190, '-s-'], [226, 'c-p'], [262, 'X-c'], [272, 'cs-'], [284, '-Xb'], [298, 'l-c'], [360, '-bX'], [370, 'c-s'], [402, 'X-c'], [411, '-lp'], [420, 'c-X'], [429, 'bs-'], [437, '-c-']],
  geese: [126, 131, 135],
  coins: [[11, 0], [13, 0], [15, 0], [17, 0], [44, 1], [46, 1], [106, -1], [108, -1], [110, -1], [138, 1], [140, 1], [184, 0], [186, 0], [220, 1], [222, 1], [266, -1], [268, -1], [288, -1], [290, -1], [292, -1], [364, -1], [366, -1], [407, 1], [416, 0], [418, 0], [424, 0]],
  goods: [[26, 1, 4], [41, -1, 5], [98, 0, 5], [119, 0, 5], [138, -1, 4], [160, 1, 3], [182, -1, 3], [206, 1, 3], [398, 0, 5], [424, 1, 4]],
  // people on the walk: [place, side, highest price, wants, how many]
  people: [[20, -1, 4, 'bag', 1], [28, 1, 4, 'bag', 1], [36, -1, 5, 'bag', 1], [44, 1, 4, 'bag', 1], [52, -1, 4, 'bag', 1], [103, 1, 4, 'bag', 1], [110, -1, 4, 'bag', 1], [122, 1, 4, 'bag', 1], [130, -1, 4, 'bag', 1], [138, -1, 4, 'bag', 1], [144, 1, 4, 'bag', 1],
    [164, -1, 6, 'umb', 1], [168, 1, 6, 'umb', 1], [173, 1, 4, 'soup', 1], [178, -1, 6, 'umb', 1], [187, -1, 4, 'soup', 1], [192, 1, 6, 'umb', 1], [197, -1, 4, 'ice', 1], [200, 1, 4, 'bag', 1], [203, 1, 4, 'soup', 1], [208, -1, 6, 'umb', 1], [214, 1, 4, 'bag', 1],
    [256, 1, 4, 'bag', 1], [263, -1, 4, 'bag', 1], [270, -1, 4, 'bag', 1], [280, 1, 4, 'bag', 1], [286, 1, 4, 'bag', 1]],
  golden: { from: 315, step: 4 }, delivery: { z: 298, few: 5, many: 9 },
  last: { from: 390, step: 4.3 },
  // three kinds of streets at the price arches: the player can see them on the people. The first one is the check scene.
  kinds: [
    { id: 'mixed', text: 'Which price?', gold: [3, 6, 2, 5, 4, 2, 6, 3, 5, 4], last: [5, 3, 6, 2, 4, 5, 4, 6, 3, 5, 2, 4] },
    { id: 'office', text: 'Price for office people?', gold: [5, 6, 5, 4, 6, 5, 6, 3, 5, 6], last: [5, 6, 4, 6, 5, 3, 6, 5, 5, 6, 4, 5] },
    { id: 'young', text: 'Price for students?', gold: [2, 3, 2, 4, 2, 3, 2, 2, 3, 2], last: [2, 3, 2, 5, 2, 2, 3, 2, 4, 2, 3, 2] }
  ],
  office: 5, crowd: 7, rita: [96, 116], thief: 198, thiefEnd: 226, rain: [156, 300], fire: 356
};
