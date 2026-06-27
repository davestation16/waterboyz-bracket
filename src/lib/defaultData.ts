/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Contestant, Matchup, Region } from '../types';

// Let's create high quality, visually exciting, Atlanta-themed seeds
export const DEFAULT_CONTESTANTS: Contestant[] = [
  // ================= PEACHTREE REGION: ATLANTA LEGENDARY EATS =================
  {
    id: 'pt-1',
    name: 'Lemon Pepper Wet Wings',
    photo_url: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=300&q=80',
    seed: 1,
    region: 'Peachtree'
  },
  {
    id: 'pt-2',
    name: 'Waffle House All-Star',
    photo_url: 'https://images.unsplash.com/photo-1587314168485-3236d6710814?auto=format&fit=crop&w=300&q=80',
    seed: 2,
    region: 'Peachtree'
  },
  {
    id: 'pt-3',
    name: 'Busy Bee Cafe',
    photo_url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=300&q=80',
    seed: 3,
    region: 'Peachtree'
  },
  {
    id: 'pt-4',
    name: 'The Varsity Chili Burger',
    photo_url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=300&q=80',
    seed: 4,
    region: 'Peachtree'
  },
  {
    id: 'pt-5',
    name: 'Slutty Vegan Burger',
    photo_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80',
    seed: 5,
    region: 'Peachtree'
  },
  {
    id: 'pt-6',
    name: 'Mary Mac’s Tea Room',
    photo_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=300&q=80',
    seed: 6,
    region: 'Peachtree'
  },
  {
    id: 'pt-7',
    name: 'JR Crickets Wings',
    photo_url: 'https://images.unsplash.com/photo-1608039829572-78524f79c4c7?auto=format&fit=crop&w=300&q=80',
    seed: 7,
    region: 'Peachtree'
  },
  {
    id: 'pt-8',
    name: 'Fox Bros Bar-B-Q',
    photo_url: 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?auto=format&fit=crop&w=300&q=80',
    seed: 8,
    region: 'Peachtree'
  },
  {
    id: 'pt-9',
    name: 'Grindhouse Killer Burgers',
    photo_url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=300&q=80',
    seed: 9,
    region: 'Peachtree'
  },
  {
    id: 'pt-10',
    name: 'Fellini’s Pizza Slice',
    photo_url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=300&q=80',
    seed: 10,
    region: 'Peachtree'
  },
  {
    id: 'pt-11',
    name: 'American Deli Philly',
    photo_url: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=300&q=80',
    seed: 11,
    region: 'Peachtree'
  },
  {
    id: 'pt-12',
    name: 'Chick-fil-A Dwarf House',
    photo_url: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=300&q=80',
    seed: 12,
    region: 'Peachtree'
  },
  {
    id: 'pt-13',
    name: 'Harold’s Chicken',
    photo_url: 'https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?auto=format&fit=crop&w=300&q=80',
    seed: 13,
    region: 'Peachtree'
  },
  {
    id: 'pt-14',
    name: 'Magic City Slider Basket',
    photo_url: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?auto=format&fit=crop&w=300&q=80',
    seed: 14,
    region: 'Peachtree'
  },
  {
    id: 'pt-15',
    name: 'Cook Out Tray',
    photo_url: 'https://images.unsplash.com/photo-1534790566855-4cb788d389ec?auto=format&fit=crop&w=300&q=80',
    seed: 15,
    region: 'Peachtree'
  },
  {
    id: 'pt-16',
    name: 'Zaxby’s Kickin Chicken',
    photo_url: 'https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=300&q=80',
    seed: 16,
    region: 'Peachtree'
  },

  // ================= BUCKHEAD REGION: ATLANTA MUSIC ICON CLASH =================
  {
    id: 'bh-1',
    name: 'OutKast',
    photo_url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=300&q=80',
    seed: 1,
    region: 'Buckhead'
  },
  {
    id: 'bh-2',
    name: 'Future (Pluto)',
    photo_url: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=300&q=80',
    seed: 2,
    region: 'Buckhead'
  },
  {
    id: 'bh-3',
    name: 'Lil Baby',
    photo_url: 'https://images.unsplash.com/photo-1487180142328-054b783fc471?auto=format&fit=crop&w=300&q=80',
    seed: 3,
    region: 'Buckhead'
  },
  {
    id: 'bh-4',
    name: '21 Savage',
    photo_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=300&q=80',
    seed: 4,
    region: 'Buckhead'
  },
  {
    id: 'bh-5',
    name: 'Usher',
    photo_url: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=300&q=80',
    seed: 5,
    region: 'Buckhead'
  },
  {
    id: 'bh-6',
    name: 'Gucci Mane',
    photo_url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=300&q=80',
    seed: 6,
    region: 'Buckhead'
  },
  {
    id: 'bh-7',
    name: 'Ludacris',
    photo_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=300&q=80',
    seed: 7,
    region: 'Buckhead'
  },
  {
    id: 'bh-8',
    name: 'T.I. (King of the South)',
    photo_url: 'https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?auto=format&fit=crop&w=300&q=80',
    seed: 8,
    region: 'Buckhead'
  },
  {
    id: 'bh-9',
    name: 'Young Thug (Jeffrey)',
    photo_url: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=300&q=80',
    seed: 9,
    region: 'Buckhead'
  },
  {
    id: 'bh-10',
    name: 'Migos (The Trio)',
    photo_url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=300&q=80',
    seed: 10,
    region: 'Buckhead'
  },
  {
    id: 'bh-11',
    name: 'Jeezy (The Snowman)',
    photo_url: 'https://images.unsplash.com/photo-1574169208507-84376144848b?auto=format&fit=crop&w=300&q=80',
    seed: 11,
    region: 'Buckhead'
  },
  {
    id: 'bh-12',
    name: 'Latto (Big Latto)',
    photo_url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=300&q=80',
    seed: 12,
    region: 'Buckhead'
  },
  {
    id: 'bh-13',
    name: 'Playboi Carti',
    photo_url: 'https://images.unsplash.com/photo-1525683879097-df41b97f4e1d?auto=format&fit=crop&w=300&q=80',
    seed: 13,
    region: 'Buckhead'
  },
  {
    id: 'bh-14',
    name: 'Andre 3000 (Flute Era)',
    photo_url: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?auto=format&fit=crop&w=300&q=80',
    seed: 14,
    region: 'Buckhead'
  },
  {
    id: 'bh-15',
    name: 'Ciara',
    photo_url: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=300&q=80',
    seed: 15,
    region: 'Buckhead'
  },
  {
    id: 'bh-16',
    name: 'Donald Glover (Childish Gambino)',
    photo_url: 'https://images.unsplash.com/photo-1526218626217-dc65a29bb444?auto=format&fit=crop&w=300&q=80',
    seed: 16,
    region: 'Buckhead'
  },

  // ================= MIDTOWN REGION: ATLANTA FAMOUS LANDMARKS =================
  {
    id: 'mt-1',
    name: 'Piedmont Park',
    photo_url: 'https://images.unsplash.com/photo-1569336415962-a4bd9f69cd83?auto=format&fit=crop&w=300&q=80',
    seed: 1,
    region: 'Midtown'
  },
  {
    id: 'mt-2',
    name: 'Ponce City Market',
    photo_url: 'https://images.unsplash.com/photo-1555169062-013468b47731?auto=format&fit=crop&w=300&q=80',
    seed: 2,
    region: 'Midtown'
  },
  {
    id: 'mt-3',
    name: 'Georgia Aquarium',
    photo_url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=300&q=80',
    seed: 3,
    region: 'Midtown'
  },
  {
    id: 'mt-4',
    name: 'Mercedes-Benz Stadium',
    photo_url: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=300&q=80',
    seed: 4,
    region: 'Midtown'
  },
  {
    id: 'mt-5',
    name: 'Atlanta BeltLine',
    photo_url: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=300&q=80',
    seed: 5,
    region: 'Midtown'
  },
  {
    id: 'mt-6',
    name: 'Little Five Points',
    photo_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=300&q=80',
    seed: 6,
    region: 'Midtown'
  },
  {
    id: 'mt-7',
    name: 'Fox Theatre',
    photo_url: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=300&q=80',
    seed: 7,
    region: 'Midtown'
  },
  {
    id: 'mt-8',
    name: 'Centennial Olympic Park',
    photo_url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=300&q=80',
    seed: 8,
    region: 'Midtown'
  },
  {
    id: 'mt-9',
    name: 'High Museum of Art',
    photo_url: 'https://images.unsplash.com/photo-1543857778-c4a1a3e0b2eb?auto=format&fit=crop&w=300&q=80',
    seed: 9,
    region: 'Midtown'
  },
  {
    id: 'mt-10',
    name: 'Krog Street Market',
    photo_url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80',
    seed: 10,
    region: 'Midtown'
  },
  {
    id: 'mt-11',
    name: 'Sweet Auburn Curb Market',
    photo_url: 'https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&w=300&q=80',
    seed: 11,
    region: 'Midtown'
  },
  {
    id: 'mt-12',
    name: 'State Farm Arena',
    photo_url: 'https://images.unsplash.com/photo-1519766304817-4f37bda74a27?auto=format&fit=crop&w=300&q=80',
    seed: 12,
    region: 'Midtown'
  },
  {
    id: 'mt-13',
    name: 'Stone Mountain',
    photo_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80',
    seed: 13,
    region: 'Midtown'
  },
  {
    id: 'mt-14',
    name: 'Cascade Fun Center',
    photo_url: 'https://images.unsplash.com/photo-1531058020387-3be344559767?auto=format&fit=crop&w=300&q=80',
    seed: 14,
    region: 'Midtown'
  },
  {
    id: 'mt-15',
    name: 'Oakland Cemetery',
    photo_url: 'https://images.unsplash.com/photo-1461696114087-3972713f9fc5?auto=format&fit=crop&w=300&q=80',
    seed: 15,
    region: 'Midtown'
  },
  {
    id: 'mt-16',
    name: 'Swan House',
    photo_url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=300&q=80',
    seed: 16,
    region: 'Midtown'
  },

  // ================= CASCADE REGION: ATLANTA CULTURE & SLANG =================
  {
    id: 'cc-1',
    name: '“Lemon Pepper Wet” (The Slang)',
    photo_url: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=300&q=80',
    seed: 1,
    region: 'Cascade'
  },
  {
    id: 'cc-2',
    name: 'The Atlanta Accent (“A-Town”)',
    photo_url: 'https://images.unsplash.com/photo-1484755560695-a4c7300c5c29?auto=format&fit=crop&w=300&q=80',
    seed: 2,
    region: 'Cascade'
  },
  {
    id: 'cc-3',
    name: '“On God” (Enforcement)',
    photo_url: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=300&q=80',
    seed: 3,
    region: 'Cascade'
  },
  {
    id: 'cc-4',
    name: '“No Cap” (Absolute Truth)',
    photo_url: 'https://images.unsplash.com/photo-1519074002996-a69e7ac46a42?auto=format&fit=crop&w=300&q=80',
    seed: 4,
    region: 'Cascade'
  },
  {
    id: 'cc-5',
    name: 'Zone 6 (East Atlanta Pride)',
    photo_url: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=300&q=80',
    seed: 5,
    region: 'Cascade'
  },
  {
    id: 'cc-6',
    name: '“Twin” (Brother / Best Friend)',
    photo_url: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=300&q=80',
    seed: 6,
    region: 'Cascade'
  },
  {
    id: 'cc-7',
    name: 'A-Town Stomp (The Dance)',
    photo_url: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=300&q=80',
    seed: 7,
    region: 'Cascade'
  },
  {
    id: 'cc-8',
    name: '“Slime” (Trust Companion)',
    photo_url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=300&q=80',
    seed: 8,
    region: 'Cascade'
  },
  {
    id: 'cc-9',
    name: '“Finna” (Getting Ready To)',
    photo_url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80',
    seed: 9,
    region: 'Cascade'
  },
  {
    id: 'cc-10',
    name: 'The “404” Area Code',
    photo_url: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?auto=format&fit=crop&w=300&q=80',
    seed: 10,
    region: 'Cascade'
  },
  {
    id: 'cc-11',
    name: '“Out South” (Clayco & Beyond)',
    photo_url: 'https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=300&q=80',
    seed: 11,
    region: 'Cascade'
  },
  {
    id: 'cc-12',
    name: 'Georgia Red Clay',
    photo_url: 'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?auto=format&fit=crop&w=300&q=80',
    seed: 12,
    region: 'Cascade'
  },
  {
    id: 'cc-13',
    name: '“Out West” (Bankhead Vibes)',
    photo_url: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?auto=format&fit=crop&w=300&q=80',
    seed: 13,
    region: 'Cascade'
  },
  {
    id: 'cc-14',
    name: 'Peach Logo State Pride',
    photo_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=300&q=80',
    seed: 14,
    region: 'Cascade'
  },
  {
    id: 'cc-15',
    name: '“Chirp” (Nextel / Calling Up)',
    photo_url: 'https://images.unsplash.com/photo-1523961131990-5ea7c61b2107?auto=format&fit=crop&w=300&q=80',
    seed: 15,
    region: 'Cascade'
  },
  {
    id: 'cc-16',
    name: 'The Water Boyz (Show Crew)',
    photo_url: 'https://images.unsplash.com/photo-1516280440614-37939bbacd6a?auto=format&fit=crop&w=300&q=80',
    seed: 16,
    region: 'Cascade'
  }
];

// Helper to pair round 1 matchups based on standard seeds
export function generateDefaultMatchups(contestants: Contestant[]): Matchup[] {
  const matchups: Matchup[] = [];
  const regions: Region[] = ['Peachtree', 'Buckhead', 'Midtown', 'Cascade'];
  
  // Standard bracket seeds pairing in round 1
  const pairings = [
    { seedA: 1, seedB: 16 },
    { seedA: 8, seedB: 9 },
    { seedA: 5, seedB: 12 },
    { seedA: 4, seedB: 13 },
    { seedA: 6, seedB: 11 },
    { seedA: 3, seedB: 14 },
    { seedA: 7, seedB: 10 },
    { seedA: 2, seedB: 15 }
  ];

  // Helper to find a contestant by region and seed
  const findContestant = (reg: string, seed: number) => {
    return contestants.find(c => c.region === reg && c.seed === seed) || null;
  };

  // 1. Generate Regional Round 1 to 4 Matchups
  regions.forEach((reg, regIndex) => {
    const regionOffset = regIndex * 15;
    const regionName = reg as 'Peachtree' | 'Buckhead' | 'Midtown' | 'Cascade';

    // Round 1: Matchups 1 to 8 (within region)
    pairings.forEach((pair, index) => {
      const matchPos = index + 1; // 1 to 8
      const matchId = regionOffset + matchPos;
      const contestantA = findContestant(regionName, pair.seedA);
      const contestantB = findContestant(regionName, pair.seedB);

      matchups.push({
        id: matchId,
        round: 1,
        region: regionName,
        position: matchPos,
        contestant_a_id: contestantA ? contestantA.id : null,
        contestant_b_id: contestantB ? contestantB.id : null,
        votes_a: 0,
        votes_b: 0,
        winner_id: null,
        is_active: matchId === 1, // Default only the first Peachtree matchup as active
        is_closed: false
      });
    });

    // Round 2: Matchups 9 to 12
    for (let i = 1; i <= 4; i++) {
      matchups.push({
        id: regionOffset + 8 + i,
        round: 2,
        region: regionName,
        position: i,
        contestant_a_id: null,
        contestant_b_id: null,
        votes_a: 0,
        votes_b: 0,
        winner_id: null,
        is_active: false,
        is_closed: false
      });
    }

    // Round 3 (Region Semis): Matchups 13 to 14
    for (let i = 1; i <= 2; i++) {
      matchups.push({
        id: regionOffset + 12 + i,
        round: 3,
        region: regionName,
        position: i,
        contestant_a_id: null,
        contestant_b_id: null,
        votes_a: 0,
        votes_b: 0,
        winner_id: null,
        is_active: false,
        is_closed: false
      });
    }

    // Round 4 (Region Finals): Matchup 15
    matchups.push({
      id: regionOffset + 15,
      round: 4,
      region: regionName,
      position: 1,
      contestant_a_id: null,
      contestant_b_id: null,
      votes_a: 0,
      votes_b: 0,
      winner_id: null,
      is_active: false,
      is_closed: false
    });
  });

  // 2. Generate Final Four Matchups (Round 5)
  // Matchup 61: Region 1 (Peachtree) Winner vs Region 2 (Buckhead) Winner
  matchups.push({
    id: 61,
    round: 5,
    region: 'Finals',
    position: 1,
    contestant_a_id: null,
    contestant_b_id: null,
    votes_a: 0,
    votes_b: 0,
    winner_id: null,
    is_active: false,
    is_closed: false
  });

  // Matchup 62: Region 3 (Midtown) Winner vs Region 4 (Cascade) Winner
  matchups.push({
    id: 62,
    round: 5,
    region: 'Finals',
    position: 2,
    contestant_a_id: null,
    contestant_b_id: null,
    votes_a: 0,
    votes_b: 0,
    winner_id: null,
    is_active: false,
    is_closed: false
  });

  // 3. Generate National Championship Matchup (Round 6)
  // Matchup 63: Matchup 61 Winner vs Matchup 62 Winner
  matchups.push({
    id: 63,
    round: 6,
    region: 'Finals',
    position: 1,
    contestant_a_id: null,
    contestant_b_id: null,
    votes_a: 0,
    votes_b: 0,
    winner_id: null,
    is_active: false,
    is_closed: false
  });

  return matchups;
}

export function getSizeConfig(size: number) {
  const s = size || 64;
  if (s === 32) {
    return {
      size: 32,
      contestantsPerRegion: 8,
      regionMatchupsCount: 7,
      r1Range: [1, 4],
      r2Range: [5, 6],
      r3Range: [7, 7],
      r4Range: null,
      finalFourIds: [29, 30],
      championshipId: 31,
      roundsCount: 5,
      roundHeaders: ['Quarterfinals (R1)', 'Semifinals (R2)', 'Region Finals (R3)']
    };
  } else if (s === 16) {
    return {
      size: 16,
      contestantsPerRegion: 4,
      regionMatchupsCount: 3,
      r1Range: [1, 2],
      r2Range: [3, 3],
      r3Range: null,
      r4Range: null,
      finalFourIds: [13, 14],
      championshipId: 15,
      roundsCount: 4,
      roundHeaders: ['Semifinals (R1)', 'Region Finals (R2)']
    };
  } else if (s === 8) {
    return {
      size: 8,
      contestantsPerRegion: 2,
      regionMatchupsCount: 1,
      r1Range: [1, 1],
      r2Range: null,
      r3Range: null,
      r4Range: null,
      finalFourIds: [5, 6],
      championshipId: 7,
      roundsCount: 3,
      roundHeaders: ['Region Finals (R1)']
    };
  } else {
    // Default size 64
    return {
      size: 64,
      contestantsPerRegion: 16,
      regionMatchupsCount: 15,
      r1Range: [1, 8],
      r2Range: [9, 12],
      r3Range: [13, 14],
      r4Range: [15, 15],
      finalFourIds: [61, 62],
      championshipId: 63,
      roundsCount: 6,
      roundHeaders: ['Round of 16 (R1)', 'Quarterfinals (R2)', 'Semifinals (R3)', 'Region Finals (R4)']
    };
  }
}

export function generateMatchupsForSize(
  contestants: Contestant[], 
  size: number, 
  regionsCount: number = 4, 
  regionNames?: string[]
): Matchup[] {
  const S = size || 64;
  const R = regionsCount || 4;
  const K = S / R; // Contestants per region
  const M = K - 1; // Matchups per region
  
  const matchups: Matchup[] = [];
  
  // Default region names if not provided
  let selectedRegions: string[] = [];
  if (regionNames && regionNames.length >= R) {
    selectedRegions = regionNames.slice(0, R);
  } else {
    if (R === 4) {
      selectedRegions = ['Peachtree', 'Buckhead', 'Midtown', 'Cascade'];
    } else if (R === 2) {
      selectedRegions = ['Peachtree', 'Buckhead'];
    } else {
      selectedRegions = ['Main'];
    }
  }

  // Calculate local pairings based on K (contestants per region)
  const pairings: { seedA: number; seedB: number }[] = [];
  if (K === 16) {
    pairings.push(
      { seedA: 1, seedB: 16 },
      { seedA: 8, seedB: 9 },
      { seedA: 5, seedB: 12 },
      { seedA: 4, seedB: 13 },
      { seedA: 6, seedB: 11 },
      { seedA: 3, seedB: 14 },
      { seedA: 7, seedB: 10 },
      { seedA: 2, seedB: 15 }
    );
  } else if (K === 8) {
    pairings.push(
      { seedA: 1, seedB: 8 },
      { seedA: 4, seedB: 5 },
      { seedA: 3, seedB: 6 },
      { seedA: 2, seedB: 7 }
    );
  } else if (K === 4) {
    pairings.push(
      { seedA: 1, seedB: 4 },
      { seedA: 2, seedB: 3 }
    );
  } else if (K === 2) {
    pairings.push(
      { seedA: 1, seedB: 2 }
    );
  } else {
    // Universal fallback pairing
    for (let i = 1; i <= K / 2; i++) {
      pairings.push({ seedA: i, seedB: K - i + 1 });
    }
  }

  const findContestant = (reg: string, seed: number) => {
    return contestants.find(c => c.region === reg && c.seed === seed) || null;
  };

  // 1. Generate Regional matchups
  selectedRegions.forEach((reg, regIndex) => {
    const regionOffset = regIndex * M;
    const regionName = reg;

    // Define the local round sizes for this region
    const roundSizes: number[] = [];
    let curr = K / 2;
    while (curr >= 1) {
      roundSizes.push(curr);
      curr /= 2;
    }

    // Build all matchups for each round programmatically
    let currentRoundOffset = 0;
    roundSizes.forEach((roundSize, rIndex) => {
      const roundNum = rIndex + 1;
      for (let pos = 1; pos <= roundSize; pos++) {
        const matchId = regionOffset + currentRoundOffset + pos;
        
        let contestant_a_id: string | null = null;
        let contestant_b_id: string | null = null;

        if (roundNum === 1) {
          const pair = pairings[pos - 1];
          if (pair) {
            const contestantA = findContestant(regionName, pair.seedA);
            const contestantB = findContestant(regionName, pair.seedB);
            contestant_a_id = contestantA ? contestantA.id : null;
            contestant_b_id = contestantB ? contestantB.id : null;
          }
        }

        matchups.push({
          id: matchId,
          round: roundNum,
          region: regionName,
          position: pos,
          contestant_a_id,
          contestant_b_id,
          votes_a: 0,
          votes_b: 0,
          winner_id: null,
          is_active: matchId === 1,
          is_closed: false
        });
      }
      currentRoundOffset += roundSize;
    });
  });

  // 2. Generate Finals matches based on regions count
  const regionRoundsCount = Math.log2(K);
  if (R === 4) {
    // Final Four (2 matches)
    matchups.push({
      id: 4 * M + 1,
      round: regionRoundsCount + 1,
      region: 'Finals',
      position: 1,
      contestant_a_id: null,
      contestant_b_id: null,
      votes_a: 0,
      votes_b: 0,
      winner_id: null,
      is_active: false,
      is_closed: false
    });

    matchups.push({
      id: 4 * M + 2,
      round: regionRoundsCount + 1,
      region: 'Finals',
      position: 2,
      contestant_a_id: null,
      contestant_b_id: null,
      votes_a: 0,
      votes_b: 0,
      winner_id: null,
      is_active: false,
      is_closed: false
    });

    // Championship (1 match)
    matchups.push({
      id: 4 * M + 3,
      round: regionRoundsCount + 2,
      region: 'Finals',
      position: 1,
      contestant_a_id: null,
      contestant_b_id: null,
      votes_a: 0,
      votes_b: 0,
      winner_id: null,
      is_active: false,
      is_closed: false
    });
  } else if (R === 2) {
    // Championship (1 match) between the two regional champions directly
    matchups.push({
      id: 2 * M + 1,
      round: regionRoundsCount + 1,
      region: 'Finals',
      position: 1,
      contestant_a_id: null,
      contestant_b_id: null,
      votes_a: 0,
      votes_b: 0,
      winner_id: null,
      is_active: false,
      is_closed: false
    });
  }

  return matchups;
}

