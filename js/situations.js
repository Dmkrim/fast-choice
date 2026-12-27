/* All business situations. Data only.
   W where to go, C what to carry, P which price, Y yes or no, F first things first.
   Option: [id, name on the sign, 3D thing on the sign, what the street does].
   crowd: n people, buy = how many of them buy, q = orders each, act = what the others do; coins = coins on the road. */
export const ITEMS = { umb: ['umbrellas', 5], soup: ['soups', 4], ice: ['ice creams', 4], water: ['bottles of water', 4], hat: ['sun hats', 5], flower: ['flowers', 5], apple: ['bags of apples', 4] };
const O = c => ['open', 'Open road', 'coin', { coins: c }];
export const SIT = {
  office: { k: 'W', text: 'Who is hungry?', opt: [['crowd', 'Big crowd', 'cone', { n: 7, buy: 2, act: 'eat' }], O(3), ['office', 'Office lunch', 'clock', { n: 5, buy: 5, q: 1.6, look: 'o' }]] },
  bus: { k: 'W', text: 'The bus is late', opt: [['stop', 'Bus stop', 'clock', { n: 6, buy: 6 }], ['square', 'Sunny square', 'hat', { n: 6, buy: 1, act: 'phone' }], O(3)] },
  gym: { k: 'W', text: 'Who needs food?', opt: [['gym', 'Gym door', 'water', { n: 4, buy: 4, q: 2, look: 'y' }], ['cafe', 'Cafe guests', 'soup', { n: 7, buy: 1, act: 'eat' }], O(3)] },
  concert: { k: 'W', text: 'The concert is over', opt: [['exit', 'Concert exit', 'note', { n: 8, buy: 8 }], ['quiet', 'Quiet street', 'lamp', { n: 2, buy: 2 }], O(3)] },
  photo: { k: 'W', text: 'Where do people wait?', opt: [['line', 'Long line', 'clock', { n: 7, buy: 6 }], ['photo', 'Photo group', 'camera', { n: 8, buy: 1, act: 'phone' }], O(3)] },
  rival: { k: 'W', text: 'One shop has nothing left', opt: [['empty', 'Empty shop', 'crate', { n: 6, buy: 6 }], ['full', 'Full shop', 'bread', { n: 7, buy: 1, act: 'eat' }], O(3)] },
  awake: { k: 'W', text: 'Who is still working?', opt: [['workers', 'Night workers', 'lamp', { n: 4, buy: 4, q: 2 }], ['party', 'Party people', 'note', { n: 8, buy: 2, act: 'eat' }], ['dark', 'Dark street', 'coin', { n: 1, buy: 1, coins: 2 }]] },
  sale: { k: 'W', text: 'Everybody runs there', opt: [['sale', 'Phone sale', 'phone', { n: 9, buy: 1, act: 'phone' }], ['road', 'Road workers', 'wrench', { n: 4, buy: 4, q: 2 }], O(3)] },
  cartfull: { k: 'W', text: 'How full is your cart?', opt: [['coins', 'Coin street', 'coin', { coins: 7 }], ['group', 'Small group', 'bag', { n: 4, buy: 4 }], ['store', 'Store room', 'crate', { goods: 7 }]] },
  line: { k: 'W', text: 'The line moves', opt: [['old', 'Old line', 'clock', { n: 6, buy: 1, act: 'leave' }], ['new', 'New line', 'arrow', { n: 6, buy: 6 }], O(3)] },
  works: { k: 'W', text: 'Road works ahead', opt: [['same', 'Same road', 'barrier', { n: 2, buy: 2 }], ['side', 'Side road', 'arrow', { n: 6, buy: 5 }], O(3)] },
  shade: { k: 'W', text: 'Too hot to stand', opt: [['sun', 'Hot sun', 'hat', { n: 3, buy: 1, act: 'leave' }], ['shade', 'Cool shade', 'umbo', { n: 6, buy: 6 }], O(3)] },
  farm: { k: 'W', text: 'Six in the morning', opt: [['farm', 'Farm workers', 'lamp', { n: 4, buy: 4, q: 2 }], ['closed', 'Closed stalls', 'crate', { n: 2, buy: 0, act: 'phone' }], O(3)] },
  show: { k: 'W', text: 'Cooking show today', opt: [['show', 'Cooking show', 'soup', { n: 9, buy: 1, act: 'eat' }], ['truck', 'Truck drivers', 'crate', { n: 4, buy: 4, q: 2 }], ['flower', 'Flower lovers', 'flower', { n: 4, buy: 3 }]] },
  tourists: { k: 'W', text: 'Tourists arrive', opt: [['tour', 'Tourist group', 'camera', { n: 8, buy: 7 }], ['band', 'Music band', 'note', { n: 8, buy: 1, act: 'phone' }], O(3)] },

  clouds: { k: 'C', text: 'Dark clouds ahead!', wx: 'rain', opt: ['umb', 'ice', 'soup'], want: { umb: 5, soup: 2, ice: 1 } },
  hot: { k: 'C', text: 'Very hot today', wx: 'hot', opt: ['ice', 'soup', 'hat'], want: { ice: 6, hat: 2 } },
  cold: { k: 'C', text: 'A cold wind comes', wx: 'cloud', opt: ['soup', 'ice', 'hat'], want: { soup: 6, hat: 1 } },
  runners: { k: 'C', text: 'Runners are coming', opt: ['water', 'soup', 'flower'], want: { water: 6, soup: 1, flower: 1 } },
  mother: { k: 'C', text: "It is Mother's Day", opt: ['flower', 'water', 'hat'], want: { flower: 5, water: 2, hat: 1 } },
  noshade: { k: 'C', text: 'No shade here', wx: 'hot', opt: ['hat', 'soup', 'umb'], want: { hat: 5, umb: 2 } },
  clear: { k: 'C', text: 'The rain stops', wx: 'clear', opt: ['umb', 'ice', 'soup'], want: { ice: 6, umb: 1, soup: 1 } },
  wedding: { k: 'C', text: 'A wedding today', opt: ['flower', 'ice', 'soup'], want: { flower: 5, ice: 2 } },
  cooks: { k: 'C', text: 'Cooks need fruit', opt: ['apple', 'hat', 'flower'], want: { apple: 6, flower: 2 } },
  wetmarket: { k: 'C', text: 'Rain over the market', wx: 'rain', opt: ['umb', 'apple', 'hat'], want: { umb: 5, apple: 2 } },
  coldnight: { k: 'C', text: 'A cold night', opt: ['soup', 'ice', 'water'], want: { soup: 6, water: 2 } },

  price: { k: 'P', p: [2, 4, 5], kinds: [['Which price?', null, [3, 6, 2, 5, 4, 2, 6, 3, 5, 4]], ['Price for office people?', 'o', [5, 6, 5, 4, 6, 5, 6, 3, 5, 6]], ['Price for students?', 'y', [2, 3, 2, 4, 2, 3, 2, 2, 3, 2]]] },
  price2: { k: 'P', p: [3, 5, 7], kinds: [['Which price?', null, [5, 7, 3, 6, 5, 3, 6, 4, 7, 5]], ['Price for tourists?', 't', [7, 8, 7, 5, 7, 8, 6, 7, 8, 7]], ['Price for neighbors?', 'y', [3, 4, 3, 4, 5, 3, 4, 3, 3, 4]]] },

  watch: { k: 'Y', text: 'Yes or no?', man: 1, best: 'bread', opt: [['watch', 'Gold watches', 'watch1', { cost: 5, bad: 1, later: { w: 'Broken!', s: 'The gold watches broke' } }], ['no', 'No, thanks', 'arrow', {}], ['bread', 'Fresh bread', 'bread', { cost: 5, goods: 7 }]] },
  sign: { k: 'Y', text: 'Free! But sign now', man: 1, best: 'read', opt: [['sign', 'Sign now', 'paper', { bad: 1, later: { m: -9, w: 'Hidden fee!', s: 'The free offer had a hidden fee' } }], ['no', 'No, thanks', 'arrow', {}], ['read', 'Read first', 'book', { cost: 2, goods: 4 }]] },
  oldbread: { k: 'Y', text: 'Half price boxes', man: 1, best: 'fresh', opt: [['old', 'Half price', 'box', { cost: 3, goods: 8, bad: 1, later: { g: -9, w: 'Old bread!', s: 'The cheap boxes were old bread' } }], ['no', 'No, thanks', 'arrow', {}], ['fresh', 'Fresh box', 'bread', { cost: 5, goods: 7 }]] },
  loan: { k: 'Y', text: 'Easy money for you?', man: 1, best: 'sell', opt: [['loan', 'Big loan', 'money', { cost: -18, bad: 1, later: { m: -29, w: 'Pay back!', s: 'The big loan cost more than it gave' } }], ['no', 'No, thanks', 'arrow', {}], ['sell', 'Sell boxes', 'box', { goods: -3, cost: -11 }]] },
  ticket: { k: 'Y', text: 'Win a car today!', man: 1, best: 'help', opt: [['ticket', 'Lucky ticket', 'paper', { cost: 5, bad: 1, later: { w: 'No luck!', s: 'The lucky ticket won nothing' } }], ['no', 'No, thanks', 'arrow', {}], ['help', 'Shop helper', 'wrench', { cost: 4, goods: 7 }]] },
  repair: { k: 'Y', text: 'The radio broke again', best: 'sell', opt: [['fix', 'Repair again', 'wrench', { cost: 7, bad: 1, later: { w: 'Broken again!', s: 'The old radio broke again' } }], ['no', 'Leave it', 'arrow', { coins: 3 }], ['sell', 'Sell it', 'money', { cost: -5 }]] },
  map: { k: 'Y', text: 'A tip for you?', man: 1, best: 'map', opt: [['map', 'Street map', 'paper', { cost: 4, rain: 12 }], ['no', 'No, thanks', 'arrow', {}], ['ring', 'Magic ring', 'watch1', { cost: 6, bad: 1, later: { w: 'Only plastic!', s: 'The magic ring was plastic' } }]] },
  order: { k: 'Y', text: 'Orders for you', best: 'big', opt: [['big', '8 boxes', 'crate', { need: 8, goods: -8, cost: -34 }], ['small', '3 boxes', 'box', { need: 3, goods: -3, cost: -12 }], ['no', 'Not now', 'arrow', { coins: 3 }]] },

  fire: { k: 'F', text: 'What first?', bug: 'fire', opt: [['fix', 'Water', 'bucket', {}], ['call', 'Phone', 'phone', {}], ['money', 'Money bag', 'money', { cost: -4 }]] },
  wheel: { k: 'F', text: 'The wheel is loose!', bug: 'wheel', opt: [['fix', 'Fix wheel', 'wrench', {}], ['call', 'Phone', 'phone', {}], ['money', 'Take photo', 'camera', { cost: -2 }]] },
  hens: { k: 'F', text: 'Hens eat your goods!', bug: 'hens', opt: [['fix', 'Stop hens', 'hat', {}], ['call', 'Phone', 'phone', {}], ['money', 'Money bag', 'money', { cost: -4 }]] }
};
