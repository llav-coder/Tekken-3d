// Database 6 Karakter Gaya Tekken (Tombol: 1=LP, 2=RP, 3=LK, 4=RK)
const ROSTER = [
  {
    id: "jin_style",
    name: "JIN K.",
    style: "Mishima Karate",
    hp: 105,
    speed: 0.09,
    colors: { outfit: 0xf5f6fa, hair: 0x111111, glove: 0xff2a55, aura: 0xff2a55 },
    combos: {
      "1,1,2": { name: "Mishima Flash", dmg: 22, height: "mid", launcher: false, push: 0.9 },
      "1,2,4": { name: "Roundhouse End", dmg: 25, height: "high", launcher: false, push: 1.1 },
      "2,1,4": { name: "Electric Upper", dmg: 24, height: "mid", launcher: true, push: 0.5 }
    },
    moves: {
      "1": { name: "Left Jab", dmg: 6, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Right Straight", dmg: 8, height: "high", launcher: false, limb: "armR" },
      "3": { name: "Low Shin Kick", dmg: 7, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Axe Launcher", dmg: 13, height: "mid", launcher: true, limb: "legR" }
    }
  },
  {
    id: "kazuya_style",
    name: "KAZUYA M.",
    style: "Devil Mishima",
    hp: 110,
    speed: 0.085,
    colors: { outfit: 0x3b1e54, hair: 0x1a1a1a, glove: 0x9b59b6, aura: 0x8e44ad },
    combos: {
      "1,1,2": { name: "Demon Slayer", dmg: 24, height: "mid", launcher: false, push: 1.0 },
      "3,1,4": { name: "Hell Lancer", dmg: 26, height: "low", launcher: false, push: 0.8 },
      "2,2,3": { name: "Wind God Fist", dmg: 27, height: "mid", launcher: true, push: 0.4 }
    },
    moves: {
      "1": { name: "Flash Punch", dmg: 7, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Gut Punch", dmg: 9, height: "mid", launcher: false, limb: "armR" },
      "3": { name: "Hell Sweep", dmg: 9, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Twin Piston", dmg: 14, height: "mid", launcher: true, limb: "legR" }
    }
  },
  {
    id: "hwoarang_style",
    name: "HWOARANG",
    style: "Taekwondo",
    hp: 98,
    speed: 0.105,
    colors: { outfit: 0x1e3799, hair: 0xe55039, glove: 0xf6b93b, aura: 0x38ada9 },
    combos: {
      "3,3,4": { name: "Flamingo Rush", dmg: 24, height: "mid", launcher: false, push: 0.9 },
      "4,4,4": { name: "Sky Rocket", dmg: 26, height: "high", launcher: true, push: 0.4 },
      "1,2,3": { name: "Ankle Cutter", dmg: 21, height: "low", launcher: false, push: 0.7 }
    },
    moves: {
      "1": { name: "Quick Jab", dmg: 5, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Body Hook", dmg: 7, height: "mid", launcher: false, limb: "armR" },
      "3": { name: "Low Whip Kick", dmg: 8, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Crescent Launch", dmg: 12, height: "mid", launcher: true, limb: "legR" }
    }
  },
  {
    id: "king_style",
    name: "KING II",
    style: "Pro Wrestling",
    hp: 125,
    speed: 0.075,
    colors: { outfit: 0xf1c40f, hair: 0xd35400, glove: 0x2c3e50, aura: 0xf39c12 },
    combos: {
      "1,2,1": { name: "Jaguar Lariat", dmg: 28, height: "mid", launcher: false, push: 1.3 },
      "2,1,2": { name: "Atlas Hammer", dmg: 30, height: "mid", launcher: true, push: 0.5 },
      "3,4,2": { name: "Dropkick Slam", dmg: 27, height: "low", launcher: false, push: 1.1 }
    },
    moves: {
      "1": { name: "Heavy Chop", dmg: 8, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Power Elbow", dmg: 11, height: "mid", launcher: false, limb: "armR" },
      "3": { name: "Stomp Low", dmg: 9, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Knee Lift", dmg: 15, height: "mid", launcher: true, limb: "legR" }
    }
  },
  {
    id: "yoshimitsu_style",
    name: "YOSHIMITSU",
    style: "Manji Ninjutsu",
    hp: 95,
    speed: 0.11,
    colors: { outfit: 0x2ecc71, hair: 0xecf0f1, glove: 0xe74c3c, aura: 0x2ecc71 },
    combos: {
      "1,1,1": { name: "Manji Spin", dmg: 22, height: "mid", launcher: false, push: 0.8 },
      "2,3,4": { name: "Dragonfly Launch", dmg: 25, height: "mid", launcher: true, push: 0.4 },
      "3,3,2": { name: "Ninja Sweep", dmg: 23, height: "low", launcher: false, push: 0.7 }
    },
    moves: {
      "1": { name: "Blade Jab", dmg: 6, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Spirit Palm", dmg: 8, height: "mid", launcher: false, limb: "armR" },
      "3": { name: "Shadow Trip", dmg: 8, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Flip Launcher", dmg: 12, height: "mid", launcher: true, limb: "legR" }
    }
  },
  {
    id: "paul_style",
    name: "PAUL P.",
    style: "Judo & Phoenix",
    hp: 115,
    speed: 0.082,
    colors: { outfit: 0xe74c3c, hair: 0xf1c40f, glove: 0x111111, aura: 0xe67e22 },
    combos: {
      "1,2,2": { name: "DEATHFIST!", dmg: 34, height: "mid", launcher: false, push: 1.5 },
      "2,3,4": { name: "Shredder Launch", dmg: 25, height: "mid", launcher: true, push: 0.4 },
      "3,2,1": { name: "Tile Splitter", dmg: 24, height: "low", launcher: false, push: 0.8 }
    },
    moves: {
      "1": { name: "Jab", dmg: 7, height: "high", launcher: false, limb: "armL" },
      "2": { name: "Phoenix Smash", dmg: 12, height: "mid", launcher: false, limb: "armR" },
      "3": { name: "Low Sweep", dmg: 8, height: "low", launcher: false, limb: "legL" },
      "4": { name: "Somersault Kick", dmg: 14, height: "mid", launcher: true, limb: "legR" }
    }
  }
];
