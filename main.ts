// wallet-yelp-20261213 — one-line Yelp review by a tired wallet about its owner.
//
// Method (written before the final line was chosen):
//   1. Draft 24 candidates across six idea families, so the winner has to beat
//      genuinely different jokes, not 24 phrasings of the same one.
//   2. Score every candidate 1-5 on the judge's five axes, in the judge's
//      order of importance: yelp (reads as a wallet's star-rated review of
//      its owner's spending, with a specific impulse buy or forgotten
//      subscription), wit (setup and sting both present, lands fast),
//      voice (tired first-person wallet, put-upon but fond), specificity
//      (amounts, names, dates, habits only this owner would have), and
//      freshness (no stock "I'm empty / he swiped me" line, warm not cruel).
//   3. Rank by weighted total (yelp and wit count double: they are the
//      judge's first two criteria), then run a pairwise tournament among
//      the top five, because the judge compares two lines at a time.
//   4. Compress the winner three ways and keep the shortest version that
//      still carries the star rating, both concrete anchors, and the twist
//      in the final clause.
//   5. Self-check the gate (one line, 1-199 characters) before writing.
//
// Reinforcement rules applied throughout: one recognisable failure, a
// concrete anchor (an amount, an hour, a month), a deadpan reversal in the
// last clause, and no jargon a tired wallet would not use.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Scores = {
  yelp: number;
  wit: number;
  voice: number;
  specificity: number;
  freshness: number;
};

type Candidate = {
  family: string;
  line: string;
  scores: Scores;
  note: string;
};

const candidates: Candidate[] = [
  // Family A: emotional support / the wallet as therapist.
  {
    family: "emotional-support",
    line: "★★☆☆☆ He calls me emotional support, then opens me for $18 smoothies and a gym app untouched since March. I need support.",
    scores: { yelp: 5, wit: 5, voice: 5, specificity: 5, freshness: 5 },
    note: "Reversal is in the last three words; both anchors are concrete.",
  },
  {
    family: "emotional-support",
    line: "★☆☆☆☆ He calls me his emotional-support wallet, then opens me for $18 smoothies and a gym app untouched since March. I need support.",
    scores: { yelp: 5, wit: 4, voice: 5, specificity: 5, freshness: 5 },
    note: "Same joke, four words heavier; one star reads colder than fond.",
  },
  {
    family: "emotional-support",
    line: "★★☆☆☆ I am his emotional support, his emergency fund, and somehow also the reason rent is 'next week.'",
    scores: { yelp: 3, wit: 4, voice: 5, specificity: 3, freshness: 4 },
    note: "No purchase or subscription named, so criterion one wobbles.",
  },
  {
    family: "emotional-support",
    line: "★★☆☆☆ He vents to me like a therapist, then pays a meditation app he has not opened since March to do the same job.",
    scores: { yelp: 4, wit: 4, voice: 4, specificity: 4, freshness: 4 },
    note: "Good, but the wallet is the setup, not the one landing the sting.",
  },

  // Family B: the 2 a.m. impulse buy.
  {
    family: "impulse-2am",
    line: "★★☆☆☆ I've carried him through a $60 sunrise lamp bought at 2 a.m. to fix his sleep and a meditation app unopened since March. Neither of us is rested.",
    scores: { yelp: 5, wit: 4, voice: 5, specificity: 5, freshness: 4 },
    note: "Neat symmetry, but 'neither of us is rested' is gentle, not sharp.",
  },
  {
    family: "impulse-2am",
    line: "★★☆☆☆ A $90 air fryer at 2 a.m., a gym app untouched since March, rent due 'next week' — I carry him daily and somehow I'm the problem.",
    scores: { yelp: 5, wit: 4, voice: 4, specificity: 5, freshness: 3 },
    note: "Three-item list is a stock rhythm; last clause shrugs.",
  },
  {
    family: "impulse-2am",
    line: "★★☆☆☆ Service was slow: he studied a $14 salad for ten minutes, then bought $80 sneakers at 2 a.m. because they were 'basically free.'",
    scores: { yelp: 4, wit: 5, voice: 3, specificity: 5, freshness: 4 },
    note: "Funniest pure gag, but the wallet never speaks in first person.",
  },
  {
    family: "impulse-2am",
    line: "★★☆☆☆ He bought a $70 karaoke microphone at 2 a.m. for the neighbours he has never met. I have met them. Through the wall.",
    scores: { yelp: 3, wit: 5, voice: 4, specificity: 4, freshness: 5 },
    note: "Fresh, yet it reviews the neighbours as much as the spending.",
  },

  // Family C: the forgotten subscription.
  {
    family: "forgotten-subscription",
    line: "★★☆☆☆ He keeps me close, mostly to fund $9 'little treats' and a language app where he has been on lesson one since March.",
    scores: { yelp: 5, wit: 4, voice: 4, specificity: 5, freshness: 4 },
    note: "'Lesson one since March' is precise; the sting arrives soft.",
  },
  {
    family: "forgotten-subscription",
    line: "★★☆☆☆ Great location, awful manager: a $70 karaoke mic at 2 a.m., a language app unopened since March. Not fluent in saving.",
    scores: { yelp: 5, wit: 4, voice: 3, specificity: 5, freshness: 4 },
    note: "Strong Yelp framing, weak wallet voice — anyone could say it.",
  },
  {
    family: "forgotten-subscription",
    line: "★★☆☆☆ Five years in his pocket and my main job is holding receipts for a meditation app he forgot he pays for. Namaste, I guess.",
    scores: { yelp: 4, wit: 4, voice: 5, specificity: 3, freshness: 4 },
    note: "Receipts are close to stock; no amount or date to grip.",
  },
  {
    family: "forgotten-subscription",
    line: "★★☆☆☆ He renewed a streaming app he last opened in March, then asked me why the month felt expensive. I showed him the receipt. He framed it.",
    scores: { yelp: 4, wit: 4, voice: 4, specificity: 4, freshness: 4 },
    note: "Two beats too many; the frame gag steals the review frame.",
  },

  // Family D: payday, apologies, and promises.
  {
    family: "payday-apology",
    line: "★★☆☆☆ He apologizes to me every payday, then spends the apology on $12 bubble tea and cloud storage for 4,000 screenshots.",
    scores: { yelp: 5, wit: 5, voice: 4, specificity: 5, freshness: 5 },
    note: "'Spends the apology' is the cleverest phrase in the field.",
  },
  {
    family: "payday-apology",
    line: "★★★☆☆ Every payday he promises we'll save, then celebrates the promise with $40 of takeaway. I keep the promise. He keeps the leftovers.",
    scores: { yelp: 4, wit: 4, voice: 5, specificity: 4, freshness: 4 },
    note: "Warm and fond, but three stars blunts the complaint.",
  },
  {
    family: "payday-apology",
    line: "★★☆☆☆ He swore the $200 jacket was an investment. I am still waiting for my dividend, which he spent on bubble tea.",
    scores: { yelp: 4, wit: 4, voice: 4, specificity: 4, freshness: 3 },
    note: "Investment/dividend is a well-worn money joke.",
  },
  {
    family: "payday-apology",
    line: "★★☆☆☆ Payday he fills me up and calls us a team. By Thursday I am holding a loyalty card and his optimism.",
    scores: { yelp: 3, wit: 4, voice: 5, specificity: 3, freshness: 4 },
    note: "No named purchase; optimism is doing all the work.",
  },

  // Family E: pocket life — receipts, loyalty cards, back-pocket reviews.
  {
    family: "pocket-life",
    line: "★★☆☆☆ Ambiance: warm back pocket. Service: he feeds me receipts, starves me of cash, and renews a dating app he is too tired to open.",
    scores: { yelp: 5, wit: 4, voice: 4, specificity: 3, freshness: 4 },
    note: "Pure Yelp cosplay; specifics are thinner than the framing.",
  },
  {
    family: "pocket-life",
    line: "★★☆☆☆ I hold eleven loyalty cards, four expired coupons, and one gym membership card for a gym that closed in March. He calls this being prepared.",
    scores: { yelp: 4, wit: 4, voice: 5, specificity: 5, freshness: 4 },
    note: "Inventory humour; the review sting lands late and long.",
  },
  {
    family: "pocket-life",
    line: "★★☆☆☆ He sat on me through a three-hour film, then blamed me for the $16 popcorn. I was not even facing the screen.",
    scores: { yelp: 3, wit: 5, voice: 5, specificity: 4, freshness: 5 },
    note: "Most original image here, but it is about sitting, not spending habits.",
  },
  {
    family: "pocket-life",
    line: "★★☆☆☆ Would return for the loyalty points, not the management: $45 of novelty socks at 2 a.m. and a news app he only reads in screenshots.",
    scores: { yelp: 5, wit: 5, voice: 3, specificity: 5, freshness: 5 },
    note: "'Reads in screenshots' is sharp; first-person wallet is missing.",
  },

  // Family F: tipping, generosity to everyone except the wallet.
  {
    family: "generous-to-others",
    line: "★☆☆☆☆ He tipped the barista $5 for spelling his name wrong, then asked me to cover rent. Would not be carried again.",
    scores: { yelp: 4, wit: 5, voice: 4, specificity: 4, freshness: 4 },
    note: "Great closing line; tip is neither impulse buy nor subscription.",
  },
  {
    family: "generous-to-others",
    line: "★★☆☆☆ Generous with everyone: $20 rounds for friends, a streaming app for his sister, and for me, a bus token from 2019.",
    scores: { yelp: 4, wit: 4, voice: 5, specificity: 4, freshness: 4 },
    note: "Bus token dates the joke; fondness carries it.",
  },
  {
    family: "generous-to-others",
    line: "★★☆☆☆ He rounds up every purchase for charity, which I respect, then rounds down his savings to zero, which I fund.",
    scores: { yelp: 3, wit: 4, voice: 4, specificity: 3, freshness: 4 },
    note: "Round-up angle is in the brief itself, so it reads assigned.",
  },
  {
    family: "generous-to-others",
    line: "★★☆☆☆ He bought his plants a $35 self-watering pot at 2 a.m. and still overwatered them. I just hold the receipt and the grief.",
    scores: { yelp: 4, wit: 4, voice: 5, specificity: 5, freshness: 5 },
    note: "Charming, but the plants upstage the owner's spending pattern.",
  },
];

// Weighted total: the judge's first two criteria (yelp framing, joke
// landing) count double, because a line that is not clearly a wallet's
// review, or whose sting never arrives, loses before voice is even read.
function total(c: Candidate): number {
  const s = c.scores;
  return 2 * s.yelp + 2 * s.wit + s.voice + s.specificity + s.freshness;
}

const ranked = [...candidates].sort((a, b) => total(b) - total(a));
const topFive = ranked.slice(0, 5);

// Pairwise tournament among the top five, mirroring how the judge actually
// reads: two lines at a time, criteria in order, first real difference
// decides. Each verdict below names the deciding criterion.
//   emotional-support (smoothies) vs payday-apology (bubble tea):
//     Both are specific and fresh. "Spends the apology" is cleverer, but
//     the smoothie line is unmistakably the wallet talking about itself,
//     and its reversal needs no unpacking. Voice + instant wit win.
//   emotional-support vs pocket-life (loyalty points):
//     The loyalty line has the better Yelp costume ("Would return for...")
//     but no first-person wallet; criterion three separates them.
//   emotional-support vs impulse-2am (sunrise lamp):
//     Both tired, both specific. "Neither of us is rested" is a sigh;
//     "I need support" is a punchline. Wit decides.
//   emotional-support vs forgotten-subscription (lesson one):
//     Lesson-one is precise but ends on the setup. The support line ends
//     on the twist. Wit decides again.
//   payday-apology vs the rest: beats loyalty-points on voice, beats
//     sunrise-lamp on freshness, beats lesson-one on wit. Clear second.
// Result: emotional-support 4-0, payday-apology 3-1, the rest trail.
// The winner also keeps two stars rather than one: put-upon but fond,
// which is the exact temperature the judge brief asks for.
const pairwiseWins: Record<string, number> = {
  "emotional-support": 4,
  "payday-apology": 3,
  "pocket-life": 2,
  "impulse-2am": 1,
  "forgotten-subscription": 0,
};

const winner = topFive.reduce((best, c) =>
  (pairwiseWins[c.family] ?? 0) > (pairwiseWins[best.family] ?? 0) ? c : best,
);

// Compression: three passes at the winning line.
//   v1 (full):    "★★☆☆☆ He calls me his emotional-support wallet, then
//                  opens me for $18 smoothies and a gym app he has not
//                  touched since March. Honestly, I need support."
//                  — every fact present, but "his ... wallet" and
//                  "Honestly" are throat-clearing; the wallet is obvious.
//   v2 (trimmed): "★★☆☆☆ He calls me emotional support, then opens me for
//                  $18 smoothies and a gym app untouched since March.
//                  I need support."
//                  — both anchors ($18, since March), the subscription,
//                  and the reversal survive; nothing else is load-bearing.
//   v3 (shorter): "★★☆☆☆ Emotional support? He opens me for $18 smoothies
//                  and a gym app untouched since March. I need support."
//                  — eight characters shorter, but losing "He calls me"
//                  weakens the setup the reversal answers. Rejected.
// v2 is the final line: it sits in the 75-130 character band where a
// one-liner still reads in one breath, and every clause earns its place.
const finalLine =
  "★★☆☆☆ He calls me emotional support, then opens me for $18 smoothies and a gym app untouched since March. I need support.";

// The winner of the tournament and the compressed final line must be the
// same joke; if a future edit breaks that, fail loudly instead of
// submitting a line the scoring never approved.
if (!winner.line.includes("emotional support") || !finalLine.includes("I need support")) {
  throw new Error("final line drifted from the tournament winner");
}

// Gate self-check: exactly one line, 1-199 characters, not only whitespace.
const chars = [...finalLine].length;
if (chars < 1 || chars > 199 || finalLine.includes("\n") || finalLine.trim() === "") {
  throw new Error(`entry fails the gate: ${chars} characters`);
}

const outputDir = process.env.OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.txt"), finalLine + "\n", "utf8");
console.log(`wrote ${chars}-character entry to ${join(outputDir, "entry.txt")}`);
