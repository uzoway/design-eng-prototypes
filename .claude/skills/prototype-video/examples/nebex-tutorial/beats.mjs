// The narrated tutorial of the Nebex concept (nebex.uzookafor.com), a long-form study walkthrough
// (2026-12-18), spoken by macOS "Daniel".
//
// Data only: tts.mjs speaks every sentence, record.mjs times the take to the speech, edit.py frames it.
//   chapters[].beats[] = { cam, say: [sentences], act: [{ at, do, target?, ... }] }
//   cam: a camera preset in edit.py. at: which sentence the action starts with (it starts as that
//   sentence starts, plus `lead` seconds). Spoken spellings ("O B six") are turned back into the
//   written form for the subtitles by SUB below.

export const VOICE = 'Daniel';
export const RATE = 168; // words per minute
export const GAP = 0.32; // silence between sentences in a beat, s
export const TAIL = 0.7; // silence after a beat, s

// Spoken → written, for subtitles.
export const SUB = [
  ['O B A D C S', 'OB-ADCS'], ['O B six', 'OB-6'], ['O B S', 'OB-S'], ['C D R', 'CDR'],
  ['S T A', 'STA'], ['B I S', 'BIS'], ['Tej-paul', 'Tejpaul'], ['nine A five fifteen', '9A515'],
];

export const chapters = [
  {
    id: 1, title: 'What this is',
    beats: [
      { cam: 'wide', say: [
        'This is a concept I built for Nebex.',
        'Nebex runs an exchange where governments buy space hardware from suppliers all over the world, and where the money for those deals is handled safely.',
      ] },
      { cam: 'wide', say: [
        'Their real app is invite only, so nobody outside the company has seen it.',
        "So I built my own take on one moment: a supplier's first few minutes on Nebex.",
      ] },
      { cam: 'top', say: [
        'The idea comes from something Tej-paul, their C E O, said in an interview.',
        "Suppliers find hundreds of millions of dollars of revenue they didn't know about, within minutes of onboarding.",
        "That's where the name comes from: Within minutes.",
      ] },
      { cam: 'wide', say: [
        'Everything on this page is made up. The supplier, the buyers, and every amount.',
        'But the export rules are real United States rules, simplified.',
      ] },
    ],
  },
  {
    id: 2, title: "Who's who on the screen",
    beats: [
      { cam: 'wide', say: ['There are three players in this story.'] },
      { cam: 'orbel', say: [
        'First, the supplier. A small French company called Orbel Systems, based in Toulouse. It is made up.',
        "You're looking at the app through Orbel's eyes. That's its name, up here in the top right corner.",
      ], act: [{ at: 1, do: 'point', target: 'orbel' }] },
      { cam: 'tableTop', say: [
        'Second, the buyers. These are government space programmes that have money set aside. That money is called a budget line.',
        'Each row in this table is one budget line.',
        "To avoid putting words in any real government's mouth, they're named by region only. Gulf sovereign E O programme. East African space agency. And so on.",
      ], act: [{ at: 1, do: 'point', target: 'rowName:Latin American EO programme' }, { at: 2, do: 'point', target: 'rowName:Gulf sovereign EO programme' }] },
      { cam: 'wide', say: ['Third, Nebex itself. It sits in the middle. It matches the two sides, and it handles the money.'],
        act: [{ at: 0, do: 'leave' }] },
      { cam: 'rail', say: [
        'The left side shows the rest of an app. Deals, Documents, Settlement and Company.',
        'Only Opportunities is built. That is on purpose: one screen, done properly.',
      ], act: [{ at: 0, do: 'point', target: 'rail:Deals' }, { at: 1, do: 'point', target: 'rail:Opportunities' }, { at: 1, do: 'leave', lead: 2.6 }] },
    ],
  },
  {
    id: 3, title: 'The three numbers at the top',
    beats: [
      { cam: 'top', say: [
        'These three numbers tell the whole story in one line.',
        'They answer a simple question. Of all the demand that matches what I make, how much can I actually go after?',
      ] },
      { cam: 'top', say: ['88.9 million euros, you can bid on now. Nothing is in the way. You can bid today.'],
        act: [{ at: 0, do: 'point', target: 'total:now' }] },
      { cam: 'top', say: ['3.4 million euros, with an export exception. You can probably sell, but there is some United States paperwork first.'],
        act: [{ at: 0, do: 'point', target: 'total:exception' }] },
      { cam: 'top', say: ['2.9 million euros, needs a licence. You would have to apply to the United States government for permission, and that takes weeks.'],
        act: [{ at: 0, do: 'point', target: 'total:licence' }] },
      { cam: 'top', say: [
        'Together, that is 95.2 million euros.',
        'That is close to the roughly 100 million dollars Nebex says an average supplier discovers. I sized the made up data to match it on purpose.',
      ], act: [{ at: 1, do: 'leave' }] },
    ],
  },
  {
    id: 4, title: 'Your products and the 25% line',
    beats: [
      { cam: 'products', say: ['Orbel makes three products.'] },
      { cam: 'products', say: [
        'O B six, a small Earth observation satellite. 7.5 million euros each.',
        'O B A D C S, an attitude control unit. That is the part that points a satellite where it needs to look. 420 thousand euros each.',
        'And O B S, an S band radio. 180 thousand euros each.',
      ], act: [{ at: 0, do: 'point', target: 'product:OB-6' }, { at: 1, do: 'point', target: 'product:OB-ADCS' }, { at: 2, do: 'point', target: 'product:OB-S' }] },
      { cam: 'products', say: [
        'Each product has a bar. The bar shows how much of its value comes from parts made in the United States.',
        'Here, the American part is the reaction wheels. Spinning wheels inside the satellite that turn it.',
      ], act: [{ at: 0, do: 'point', target: 'bar:OB-6' }] },
      { cam: 'products', say: [
        'Now, why does this matter? Look at this small line on each bar. It marks 25 percent.',
        'If American controlled parts make up more than 25 percent of a product\'s value, United States export rules follow that product wherever it is sold.',
        "At 25 percent or less, they don't.",
        'That threshold is called de minimis. It is Latin for too small to matter.',
      ], act: [{ at: 0, do: 'point', target: 'tick:OB-ADCS' }, { at: 3, do: 'point', target: 'deminimisNote' }] },
      { cam: 'products', say: [
        'Think of it like a recipe. If more than a quarter of the ingredients, by value, came from one country, that country gets a say in where you can sell the dish.',
      ] },
      { cam: 'products', say: [
        'Now read the bars.',
        'O B six is 6 percent American. The wheels are a small slice of a 7.5 million euro satellite. Well under 25 percent, so American rules do not reach it.',
        'O B A D C S is 39 percent American. The wheels are a big chunk of a small unit. Over 25 percent, so American rules apply.',
        'O B S is zero percent. No American parts at all.',
        'So the problem product is O B A D C S. Remember that.',
      ], act: [{ at: 1, do: 'point', target: 'bar:OB-6' }, { at: 2, do: 'point', target: 'bar:OB-ADCS' }, { at: 3, do: 'point', target: 'bar:OB-S' }, { at: 4, do: 'point', target: 'bar:OB-ADCS' }, { at: 4, do: 'leave', lead: 2.8 }] },
    ],
  },
  {
    id: 5, title: 'Reading one row',
    beats: [
      { cam: 'tableTop', say: [
        'Every row is a deal. Reading from left to right.',
        "Who is buying, and what for. Which of Orbel's products. How much it is worth. And when bids are due.",
        'Then three chips. These are the heart of the concept.',
      ], act: [{ at: 1, do: 'point', target: 'rowName:Gulf sovereign EO programme' }, { at: 2, do: 'point', target: 'chip:Gulf sovereign EO programme:Export path' }] },
      { cam: 'tableTop', say: [
        "A list of opportunities is useless if half of them can't actually happen.",
        'So each row answers three questions. And clicking any chip opens a short reason.',
      ], act: [{ at: 1, do: 'leave' }] },
      // Export path
      { cam: 'tableBottom', say: [
        'The first chip is the export path. It answers: am I allowed to sell this there?',
        'There are four answers.',
      ] },
      { cam: 'tableBottom', say: [
        'Under de minimis, in green. The American share is 25 percent or less, so American export rules do not apply. Go.',
        'No licence needed, also green. American rules do apply, because the share is over 25 percent. But for this destination, they do not require a licence for this kind of part. Also go.',
      ], act: [{ at: 0, do: 'point', target: 'chip:North-East Asian space agency:Export path' }, { at: 1, do: 'point', target: 'chip:South Asian space agency:Export path' }] },
      { cam: 'tableBottom', say: [
        "Exception likely, in amber. Normally you'd need a licence. But this buyer's country is a close American ally, so there is a shortcut, called License Exception S T A. It is paperwork, not a full application.",
        'Licence needed, in red. You must apply to the American Commerce Department for permission. It takes weeks, so you plan for it.',
      ], act: [{ at: 0, do: 'point', target: 'chip:Gulf sovereign constellation:Export path' }, { at: 1, do: 'point', target: 'chip:Gulf national operator:Export path' }] },
      { cam: 'tableBottom', say: [
        'Here is the clever part. Why do rows with the same product get different answers? Because the destination is different.',
        'The United States sorts countries into groups. Close allies. Everyone else. And embargoed countries it will not sell to at all.',
        'To keep it made up, each buyer has a destination group, never a real country.',
      ], act: [{ at: 0, do: 'leave' }] },
      { cam: 'tableBottom', say: [
        "Look. Gulf sovereign constellation buys O B A D C S, at 39 percent American. It's in the close ally group. So: exception likely.",
        'Gulf national operator buys the same unit, but it is not in that group. So: licence needed.',
        'And South Asian space agency also buys the same unit. But for that destination, this kind of part is not controlled. So: no licence needed.',
      ], act: [{ at: 0, do: 'point', target: 'rowName:Gulf sovereign constellation' }, { at: 1, do: 'point', target: 'rowName:Gulf national operator' }, { at: 2, do: 'point', target: 'rowName:South Asian space agency' }] },
      { cam: 'tableBottom', say: [
        'Click a chip, and the reason opens right inside the row.',
        'It tells you the share, the rule, and the section of the regulations it comes from.',
        'Every reason ends with the same line: indicative only. Classification and valuation need your export counsel. It is a guide, not legal advice.',
      ], act: [{ at: 0, do: 'click', target: 'chip:Gulf sovereign constellation:Export path', settle: 1.2 }] },
      { cam: 'tableBottom', say: [
        'And when a row buys two products, the stricter answer wins. If one product needs a licence, the whole deal does.',
      ], act: [{ at: 0, do: 'click', target: 'chip:Gulf sovereign constellation:Export path', settle: 1.0 }, { at: 0, do: 'point', target: 'rowName:East African space agency', lead: 1.6 }] },
      // Return
      { cam: 'tableTop', say: [
        'The second chip is industrial return. It asks: does this count for France, and what does the buyer want back?',
        'Nebex runs a programme with France. For every euro the French government spends on space abroad, one euro has to come back to French industry.',
      ], act: [{ at: 0, do: 'point', target: 'chip:South-East Asian space agency:Industrial return' }] },
      { cam: 'tableTop', say: [
        'One euro for one euro, in green. Orbel is French, so this sale counts toward France\'s return. Good for Orbel, and good for France.',
        '30 percent local work, in grey. This buyer wants 30 percent of the work done in its own country. So Orbel would need a local partner. The other 70 percent still counts for France.',
      ], act: [{ at: 0, do: 'point', target: 'chip:South-East Asian space agency:Industrial return' }, { at: 1, do: 'click', target: 'chip:Latin American EO programme:Industrial return', settle: 1.2 }] },
      // Payment
      { cam: 'tableTop', say: [
        'The third chip is payment. How and when do I get paid?',
        'Two milestones means a smaller deal. 30 percent when ordered, 70 percent on delivery.',
      ], act: [{ at: 0, do: 'click', target: 'chip:Latin American EO programme:Industrial return', settle: 0.8 }, { at: 1, do: 'point', target: 'chip:South Asian space agency:Payment' }] },
      { cam: 'tableTop', say: [
        'Trade finance is for the big satellite deals. The money comes in four milestones over about two years.',
        'Meanwhile Orbel has to buy the reaction wheels early, because they take nine months to arrive. Nebex can fund that up front. More on that in the deal path.',
        'And every payment chip says: payment insured, launch outcome isn\'t. The payment is insured, but nobody insures that the rocket works. That comes from a real Nebex deal in Mexico.',
      ], act: [{ at: 0, do: 'click', target: 'chip:Gulf sovereign EO programme:Payment', settle: 1.2 }, { at: 2, do: 'click', target: 'chip:Gulf sovereign EO programme:Payment', settle: 0.8, lead: 5.5 }] },
      // Sort + hidden
      { cam: 'tableTop', say: [
        'Up here you can sort. Value sorts by size only.',
        'Ready now puts everything you can bid on first, then the biggest.',
      ], act: [{ at: 0, do: 'click', target: 'sort:Value', settle: 1.4, lead: 0.9 }, { at: 1, do: 'click', target: 'sort:Ready now', settle: 1.4 }] },
      { cam: 'note', say: [
        'And down here, a note. Two programmes are hidden.',
        'They are in countries the United States embargoes, where the 25 percent allowance does not exist at all.',
        'So they are counted, but not listed. Even after the swap you are about to see, they stay hidden, because European and United Nations embargoes apply too.',
      ], act: [{ at: 0, do: 'point', target: 'note' }, { at: 2, do: 'leave', lead: 3 }] },
    ],
  },
  {
    id: 6, title: 'The swap',
    beats: [
      { cam: 'wide', say: [
        'This is the moment the whole thing is built around.',
        'Here is the question a founder would actually ask. What if I just used European wheels?',
      ], act: [{ at: 1, do: 'point', target: 'eu', lead: 1.2 }] },
      { cam: 'wide', say: [
        'One click.',
        'The bars drop. O B A D C S goes from 39 percent to zero, and crosses the 25 percent line.',
        'The chips change. Each row flips the moment its product\'s bar crosses the line. So the chips change because of the bar, not on a timer.',
        'The rows re-sort, sliding up into the ready group.',
        'And the totals roll. 88.9 million becomes 95.2 million. The other two go to zero.',
      ], act: [{ at: 0, do: 'click', target: 'eu', settle: 2.6, lead: 0.5 }] },
      { cam: 'top', say: [
        'So 6.3 million euros of deals just went from wait for the United States government, to bid today. From one design decision.',
        'Normally a founder would learn that after weeks with export lawyers. Here, it takes one click.',
      ] },
      { cam: 'wide', say: [
        'Switch back, and it goes back just as smoothly. You can even flip it in the middle of the animation, and it reverses from wherever it is.',
      ], act: [{ at: 0, do: 'click', target: 'us', settle: 2.4, lead: 0.4 }] },
      { cam: 'wide', say: [
        'This is what makes it more than a supplier search page. Sites like sat search already list parts.',
        'None of them tell you whether a deal is allowed, or how it gets paid. That is the part only Nebex can do.',
      ], act: [{ at: 0, do: 'leave' }] },
    ],
  },
  {
    id: 7, title: 'The deal path',
    beats: [
      { cam: 'tableTop', say: [
        'Now, how does the money actually move? Every row has an arrow on the right. It opens the deal path.',
      ], act: [{ at: 0, do: 'point', target: 'deal:Gulf sovereign EO programme', lead: 2.2 }] },
      { cam: 'drawerTop', say: [
        'This one shows a single deal from start to finish. The Gulf programme, buying two satellites for 31.2 million euros.',
        'Along the top is a timeline you can drag, or move with the arrow keys.',
      ], act: [{ at: 0, do: 'click', target: 'deal:Gulf sovereign EO programme', settle: 1.4, lead: 0 }, { at: 1, do: 'point', target: 'handle' }] },
      { cam: 'drawerTop', say: [
        'Award, in April 2027. Orbel wins. Nebex issues 900 thousand euros of exchange credits, to buy the reaction wheels up front.',
        'Signature. The first payment. 10 percent, 3.1 million.',
        'C D R, the critical design review. 30 percent.',
        'Delivery. 40 percent.',
        'And in orbit, once it works in space. The last 20 percent.',
      ], act: [{ at: 0, do: 'point', target: 'ms:Award' }, { at: 1, do: 'point', target: 'ms:Signature' }, { at: 2, do: 'point', target: 'ms:CDR' }, { at: 3, do: 'point', target: 'ms:Delivery' }, { at: 4, do: 'point', target: 'ms:In orbit' }] },
      { cam: 'drawerTop', say: [
        'Exchange credits, in plain words.',
        'Nebex pays for the wheels before Orbel has been paid anything.',
        'The credits can only be spent with the approved wheel vendor. They are not cash, and Nebex holds the title to the parts.',
        'Nebex is careful to say this is not a loan. No debt, and no interest. So say trade finance, or exchange credits. Never loan.',
      ], act: [{ at: 0, do: 'point', target: 'creditsLegend' }, { at: 3, do: 'leave' }] },
      { cam: 'drawerBottom', say: [
        'Below the timeline is settlement. How each payment gets split. This is Nebex\'s own published order.',
        'First, principal is recouped. The 900 thousand Nebex fronted comes back.',
        'Second, the platform fee. Nebex\'s cut. About 47 thousand here.',
        'Third, the rest goes to Orbel. About 2.2 million from this first payment.',
      ], act: [{ at: 1, do: 'point', target: 'settle:Principal recouped' }, { at: 2, do: 'point', target: 'settle:Platform fee' }, { at: 3, do: 'point', target: 'settle:Released to Orbel' }] },
      { cam: 'drawerTop', say: [
        'Drag along, and every payment settles the same way.',
        'After the first payment the credits are fully paid back. So every later payment is just the fee, and Orbel\'s share.',
      ], act: [{ at: 0, do: 'drag', target: 'ms:Delivery', lead: 0.6 }] },
      { cam: 'drawerBottom', say: [
        'At delivery, 12.5 million comes in. 187 thousand is the fee. About 12.3 million goes to Orbel.',
        'Over the whole deal, Orbel receives about 29.8 million euros. That is the 31.2 million, minus the 900 thousand Nebex already spent on Orbel\'s wheels, minus about 468 thousand in fees.',
      ], act: [{ at: 0, do: 'point', target: 'settle:Released to Orbel' }] },
      { cam: 'drawerBottom', say: [
        'One honest note. The 1.5 percent fee is invented. The drawer says so, because Nebex has not published its rate.',
        'And only this one row\'s deal path is built. The other rows open an honest note instead of fake numbers.',
      ], act: [{ at: 0, do: 'point', target: 'finePrint' }] },
      { cam: 'drawerTop', say: ['Drag it back, and close it.'],
        act: [{ at: 0, do: 'drag', target: 'ms:Signature', lead: 0.3 }, { at: 0, do: 'click', target: 'close', settle: 1.0, lead: 2.0 }] },
    ],
  },
  {
    id: 8, title: "What's real and what isn't",
    beats: [
      { cam: 'wide', say: [
        'So, what is real here?',
        'The United States export rules, simplified, and checked against the current regulations, with the section named in every reason.',
        "Nebex's settlement order. Principal, then fee, then supplier.",
        "France's one euro for one euro programme. Insured payments. The milestone shape. And Nebex's own fonts and colours.",
      ], act: [{ at: 0, do: 'leave' }] },
      { cam: 'wide', say: [
        'What is invented? The supplier, the buyers, every amount, the fee rate, and where each buyer is.',
        "What is not covered? Europe's own export rules on Orbel's side. The page says so. And the real app, which I have never seen.",
      ] },
      { cam: 'top', say: [
        'If you remember one line from this chapter, make it this one.',
        'I built this from your public material, so I am sure parts of it are wrong. I would love to see how the real first session works.',
      ] },
    ],
  },
  {
    id: 9, title: 'How I built it',
    beats: [
      { cam: 'wide', say: [
        'Last, how it was built.',
        'React and TypeScript, the same stack Nebex uses, with Motion for the animation.',
        'Built with Claude Code, in small steps, each one reviewed before the next.',
      ] },
      { cam: 'products', say: [
        'The export rules are a small table of six rules. Each one has its own test that names the regulation. So the numbers on screen cannot drift away from the rules.',
        'I approved still screens before adding any motion. Then I tested each animation on its own, before putting it all together.',
      ] },
      { cam: 'wide', say: [
        'It was checked in Chrome and Safari, on an iPhone, where the table turns into cards, and with VoiceOver.',
        'It scores 98 on mobile and 100 on desktop in Lighthouse.',
        'It works from the keyboard. Arrows move around, Enter opens, S flips the wheels, and Escape closes.',
        'About a day of research, then about two days to build.',
      ] },
      { cam: 'wide', say: [
        'And that is the whole concept. Discover, analyse, and navigate. The three things the role description asks for, on one screen.',
      ] },
    ],
  },
];
