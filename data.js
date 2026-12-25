// DraftCouncil champion dataset (sample data, hand-curated for the MVP).
// NOTE: ratings and matchup relations are illustrative estimates for demo
// purposes, not official Riot Games data. DraftCouncil is an advisor, not
// a predictor: it shows its reasoning so players can judge for themselves.
//
// Fields:
//   id         unique slug
//   name       display name
//   roles      primary roles: TOP / JUNGLE / MID / ADC / SUPPORT
//   damage     "AD" | "AP" | "Hybrid"
//   phase      power curve scores 0-10: { early, mid, late }
//   engage     engage / initiation strength 0-10
//   tank       frontline durability 0-10
//   mobility   mobility 0-10
//   cc         crowd control 0-10
//   counters   ids this champion tends to do well against (lane / skirmish)
//   synergies  ids this champion pairs especially well with
//   blurb      one-line identity used by the council's narration

const CHAMPIONS = [
  // ---- TOP ----
  { id: "aatrox", name: "Aatrox", roles: ["TOP"], damage: "AD",
    phase: { early: 6, mid: 9, late: 6 }, engage: 5, tank: 6, mobility: 5, cc: 5,
    counters: ["ksante", "gnar", "shen"], synergies: ["sejuani", "orianna", "karma"],
    blurb: "mid-game drain-tank skirmisher who wants extended fights" },
  { id: "camille", name: "Camille", roles: ["TOP"], damage: "AD",
    phase: { early: 5, mid: 8, late: 8 }, engage: 7, tank: 4, mobility: 9, cc: 6,
    counters: ["gnar", "rumble", "ksante"], synergies: ["sejuani", "galio-none", "orianna"],
    blurb: "precision diver who locks down a single target with Hextech Ultimatum" },
  { id: "darius", name: "Darius", roles: ["TOP"], damage: "AD",
    phase: { early: 9, mid: 7, late: 4 }, engage: 3, tank: 6, mobility: 2, cc: 4,
    counters: ["jax", "shen", "ksante"], synergies: ["karma", "lulu", "nocturne"],
    blurb: "lane bully who snowballs resets through Noxian Guillotine" },
  { id: "fiora", name: "Fiora", roles: ["TOP"], damage: "AD",
    phase: { early: 6, mid: 7, late: 10 }, engage: 2, tank: 3, mobility: 8, cc: 3,
    counters: ["aatrox", "darius", "jax"], synergies: ["sejuani", "karma"],
    blurb: "split-push duelist who outscales almost every top laner" },
  { id: "gnar", name: "Gnar", roles: ["TOP"], damage: "AD",
    phase: { early: 7, mid: 7, late: 6 }, engage: 8, tank: 6, mobility: 7, cc: 8,
    counters: ["darius", "renekton", "shen"], synergies: ["orianna", "rakan", "ashe"],
    blurb: "ranged bully who becomes a teamfight wombo threat in Mega form" },
  { id: "jax", name: "Jax", roles: ["TOP", "JUNGLE"], damage: "Hybrid",
    phase: { early: 5, mid: 7, late: 10 }, engage: 5, tank: 5, mobility: 6, cc: 5,
    counters: ["camille", "ksante", "shen"], synergies: ["karma", "lulu", "orianna"],
    blurb: "scaling duelist and split-push insurance policy" },
  { id: "ksante", name: "K'Sante", roles: ["TOP"], damage: "AD",
    phase: { early: 6, mid: 7, late: 6 }, engage: 6, tank: 9, mobility: 6, cc: 7,
    counters: ["renekton", "rumble", "jax"], synergies: ["azir", "jinx", "karma"],
    blurb: "frontline warden who can kidnap a carry out of the fight" },
  { id: "renekton", name: "Renekton", roles: ["TOP"], damage: "AD",
    phase: { early: 10, mid: 6, late: 3 }, engage: 6, tank: 6, mobility: 6, cc: 5,
    counters: ["jax", "fiora", "camille"], synergies: ["nidalee-none", "vi", "karma"],
    blurb: "early-game lane tyrant who must convert pressure before he falls off" },
  { id: "rumble", name: "Rumble", roles: ["TOP", "MID"], damage: "AP",
    phase: { early: 8, mid: 9, late: 5 }, engage: 4, tank: 4, mobility: 4, cc: 4,
    counters: ["ksante", "shen", "jax"], synergies: ["sejuani", "rakan", "varus"],
    blurb: "lane-dominant AP bruiser whose Equalizer decides objective fights" },
  { id: "shen", name: "Shen", roles: ["TOP", "SUPPORT"], damage: "AD",
    phase: { early: 6, mid: 7, late: 6 }, engage: 5, tank: 8, mobility: 5, cc: 6,
    counters: ["camille", "fiora"], synergies: ["kaisa", "jinx", "nocturne"],
    blurb: "global shield and taunt; turns any skirmish into a numbers advantage" },

  // ---- JUNGLE ----
  { id: "leesin", name: "Lee Sin", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 10, mid: 7, late: 4 }, engage: 8, tank: 5, mobility: 10, cc: 6,
    counters: ["kindred", "graves", "maokai"], synergies: ["orianna", "ahri", "renekton"],
    blurb: "early playmaker; kick a carry into your team or fall off trying" },
  { id: "vi", name: "Vi", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 7, mid: 8, late: 6 }, engage: 9, tank: 6, mobility: 7, cc: 8,
    counters: ["kindred", "graves", "leesin"], synergies: ["ahri", "kaisa", "camille"],
    blurb: "point-and-click lockdown that deletes immobile carries" },
  { id: "sejuani", name: "Sejuani", roles: ["JUNGLE"], damage: "AP",
    phase: { early: 5, mid: 8, late: 7 }, engage: 10, tank: 9, mobility: 5, cc: 9,
    counters: ["maokai", "xinzhao"], synergies: ["aatrox", "jax", "rumble", "kaisa"],
    blurb: "frontline engage tank; melee teammates turn her passive into stuns" },
  { id: "kindred", name: "Kindred", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 6, mid: 7, late: 9 }, engage: 2, tank: 2, mobility: 7, cc: 2,
    counters: ["sejuani", "maokai", "xinzhao"], synergies: ["lulu", "karma", "shen"],
    blurb: "scaling marksman jungler; Lamb's Respite denies burst comps" },
  { id: "graves", name: "Graves", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 7, mid: 8, late: 7 }, engage: 3, tank: 5, mobility: 6, cc: 2,
    counters: ["sejuani", "maokai", "vi"], synergies: ["karma", "renata", "leona"],
    blurb: "invading carry jungler who out-farms tank junglers" },
  { id: "xinzhao", name: "Xin Zhao", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 9, mid: 7, late: 5 }, engage: 8, tank: 6, mobility: 6, cc: 6,
    counters: ["kindred", "graves", "leesin"], synergies: ["ahri", "karma", "renekton"],
    blurb: "early skirmisher who forces fights before scalers come online" },
  { id: "maokai", name: "Maokai", roles: ["JUNGLE", "SUPPORT"], damage: "AP",
    phase: { early: 5, mid: 8, late: 7 }, engage: 9, tank: 9, mobility: 4, cc: 9,
    counters: ["xinzhao", "leesin"], synergies: ["jinx", "varus", "azir"],
    blurb: "point-and-click root plus a lane-wide ultimate for objective setups" },
  { id: "nocturne", name: "Nocturne", roles: ["JUNGLE"], damage: "AD",
    phase: { early: 5, mid: 9, late: 6 }, engage: 9, tank: 5, mobility: 6, cc: 5,
    counters: ["kindred", "graves"], synergies: ["shen", "orianna", "darius"],
    blurb: "global darkness dive that punishes split, squishy teams" },

  // ---- MID ----
  { id: "ahri", name: "Ahri", roles: ["MID"], damage: "AP",
    phase: { early: 6, mid: 9, late: 6 }, engage: 6, tank: 2, mobility: 9, cc: 6,
    counters: ["viktor", "azir", "corki"], synergies: ["vi", "xinzhao", "leesin"],
    blurb: "pick mage; one Charm with jungle follow-up ends the lane" },
  { id: "azir", name: "Azir", roles: ["MID"], damage: "AP",
    phase: { early: 4, mid: 7, late: 10 }, engage: 6, tank: 2, mobility: 6, cc: 5,
    counters: ["sylas", "akali", "taliyah"], synergies: ["sejuani", "ksante", "rakan"],
    blurb: "hyper-scaling DPS mage who needs a frontline to hide behind" },
  { id: "orianna", name: "Orianna", roles: ["MID"], damage: "AP",
    phase: { early: 5, mid: 8, late: 9 }, engage: 5, tank: 2, mobility: 3, cc: 7,
    counters: ["azir", "viktor", "taliyah"], synergies: ["rakan", "gnar", "nocturne", "camille"],
    blurb: "ball-delivery wombo mage; Shockwave turns dives into team wipes" },
  { id: "sylas", name: "Sylas", roles: ["MID", "JUNGLE"], damage: "AP",
    phase: { early: 6, mid: 9, late: 6 }, engage: 7, tank: 5, mobility: 7, cc: 5,
    counters: ["azir", "viktor", "corki"], synergies: ["sejuani", "rakan", "vi"],
    blurb: "skirmish mage who steals the best ultimate on the enemy team" },
  { id: "akali", name: "Akali", roles: ["MID", "TOP"], damage: "AP",
    phase: { early: 5, mid: 10, late: 5 }, engage: 6, tank: 3, mobility: 10, cc: 1,
    counters: ["viktor", "azir", "corki"], synergies: ["sejuani", "shen", "karma"],
    blurb: "backline assassin; shroud makes her nearly impossible to peel" },
  { id: "viktor", name: "Viktor", roles: ["MID"], damage: "AP",
    phase: { early: 5, mid: 7, late: 10 }, engage: 2, tank: 2, mobility: 3, cc: 5,
    counters: ["sylas", "taliyah"], synergies: ["sejuani", "braum", "jinx"],
    blurb: "waveclear-and-scale control mage for front-to-back fights" },
  { id: "taliyah", name: "Taliyah", roles: ["MID", "JUNGLE"], damage: "AP",
    phase: { early: 7, mid: 9, late: 6 }, engage: 5, tank: 2, mobility: 7, cc: 7,
    counters: ["akali", "sylas", "ahri"], synergies: ["vi", "xinzhao", "pantheon-none"],
    blurb: "roaming battlemage whose Weaver's Wall cuts teams in half" },
  { id: "corki", name: "Corki", roles: ["MID", "ADC"], damage: "Hybrid",
    phase: { early: 5, mid: 9, late: 8 }, engage: 3, tank: 2, mobility: 6, cc: 1,
    counters: ["azir", "viktor"], synergies: ["karma", "sejuani", "rakan"],
    blurb: "package-delivering poke carry for siege and objective setups" },

  // ---- ADC ----
  { id: "jinx", name: "Jinx", roles: ["ADC"], damage: "AD",
    phase: { early: 4, mid: 6, late: 10 }, engage: 2, tank: 1, mobility: 3, cc: 4,
    counters: ["zeri", "caitlyn"], synergies: ["lulu", "braum", "maokai", "ksante"],
    blurb: "reset hypercarry; one takedown turns her into a cleanup machine" },
  { id: "kaisa", name: "Kai'Sa", roles: ["ADC"], damage: "Hybrid",
    phase: { early: 5, mid: 8, late: 9 }, engage: 5, tank: 2, mobility: 7, cc: 1,
    counters: ["caitlyn", "ashe"], synergies: ["nautilus", "rakan", "vi", "shen"],
    blurb: "dive-follow-up carry who evolves into whatever the comp needs" },
  { id: "ezreal", name: "Ezreal", roles: ["ADC"], damage: "AD",
    phase: { early: 6, mid: 9, late: 6 }, engage: 1, tank: 1, mobility: 10, cc: 0,
    counters: ["lucian", "caitlyn", "ashe"], synergies: ["karma", "renata", "braum"],
    blurb: "self-peeling poke carry; nearly impossible to dive" },
  { id: "ashe", name: "Ashe", roles: ["ADC"], damage: "AD",
    phase: { early: 8, mid: 7, late: 7 }, engage: 8, tank: 1, mobility: 2, cc: 7,
    counters: ["kaisa", "zeri", "jinx"], synergies: ["braum", "sejuani", "gnar"],
    blurb: "utility carry; Enchanted Crystal Arrow starts fights from fog" },
  { id: "varus", name: "Varus", roles: ["ADC"], damage: "Hybrid",
    phase: { early: 9, mid: 8, late: 6 }, engage: 7, tank: 1, mobility: 2, cc: 7,
    counters: ["kaisa", "zeri"], synergies: ["karma", "rumble", "maokai"],
    blurb: "lane-dominant poke plus a chain-CC ultimate for picks" },
  { id: "caitlyn", name: "Caitlyn", roles: ["ADC"], damage: "AD",
    phase: { early: 10, mid: 5, late: 8 }, engage: 2, tank: 1, mobility: 4, cc: 4,
    counters: ["kaisa", "jinx", "zeri"], synergies: ["karma", "lux-none", "nautilus"],
    blurb: "siege carry who wins lane by range and takes towers by default" },
  { id: "lucian", name: "Lucian", roles: ["ADC", "MID"], damage: "AD",
    phase: { early: 10, mid: 8, late: 4 }, engage: 3, tank: 2, mobility: 8, cc: 0,
    counters: ["kaisa", "zeri", "jinx"], synergies: ["braum", "karma", "nautilus"],
    blurb: "early lane bully who must snowball before his range betrays him" },
  { id: "zeri", name: "Zeri", roles: ["ADC"], damage: "AD",
    phase: { early: 4, mid: 7, late: 10 }, engage: 2, tank: 1, mobility: 9, cc: 2,
    counters: ["ashe", "varus"], synergies: ["lulu", "karma", "yuumi-none"],
    blurb: "kiting hypercarry who melts grouped teams with Lightning Crash" },

  // ---- SUPPORT ----
  { id: "thresh", name: "Thresh", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 8, mid: 8, late: 6 }, engage: 8, tank: 6, mobility: 3, cc: 9,
    counters: ["lulu", "karma", "renata"], synergies: ["lucian", "jinx", "kaisa"],
    blurb: "playmaking warden; lantern rescues carries from any dive" },
  { id: "nautilus", name: "Nautilus", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 9, mid: 7, late: 5 }, engage: 10, tank: 8, mobility: 3, cc: 10,
    counters: ["lulu", "karma", "renata"], synergies: ["kaisa", "lucian", "caitlyn"],
    blurb: "all-in engage support; depth charge cannot be dodged, only endured" },
  { id: "lulu", name: "Lulu", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 7, mid: 7, late: 8 }, engage: 2, tank: 2, mobility: 4, cc: 8,
    counters: ["nautilus", "leona", "rakan"], synergies: ["jinx", "zeri", "kindred", "jax"],
    blurb: "hypercarry bodyguard; polymorph deletes assassins from the fight" },
  { id: "karma", name: "Karma", roles: ["SUPPORT", "MID"], damage: "AP",
    phase: { early: 9, mid: 7, late: 6 }, engage: 4, tank: 3, mobility: 6, cc: 5,
    counters: ["nautilus", "leona"], synergies: ["ezreal", "caitlyn", "varus", "darius"],
    blurb: "lane bully enchanter; Mantra shield speeds whole teams into fights" },
  { id: "rakan", name: "Rakan", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 5, mid: 9, late: 7 }, engage: 10, tank: 4, mobility: 9, cc: 8,
    counters: ["karma", "renata"], synergies: ["kaisa", "orianna", "gnar", "corki"],
    blurb: "flash-engage charmer; the best wombo starter in the support pool" },
  { id: "leona", name: "Leona", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 9, mid: 7, late: 6 }, engage: 10, tank: 9, mobility: 3, cc: 10,
    counters: ["lulu", "karma", "renata"], synergies: ["lucian", "kaisa", "graves"],
    blurb: "CC-chain tank; if she touches your carry, the carry is gone" },
  { id: "renata", name: "Renata Glasc", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 7, mid: 8, late: 8 }, engage: 6, tank: 3, mobility: 3, cc: 7,
    counters: ["nautilus", "leona", "rakan"], synergies: ["ezreal", "graves", "jinx"],
    blurb: "anti-dive disengage; Hostile Takeover makes divers kill each other" },
  { id: "braum", name: "Braum", roles: ["SUPPORT"], damage: "AP",
    phase: { early: 7, mid: 7, late: 7 }, engage: 6, tank: 8, mobility: 4, cc: 8,
    counters: ["leona", "nautilus"], synergies: ["lucian", "ashe", "jinx", "ezreal"],
    blurb: "shield wall peeler; projectile blockers erase poke comps" },
];

// Clean placeholder synergy ids that are not in the dataset (kept above only
// as authoring notes) so lookups never dangle.
const _ids = new Set(CHAMPIONS.map((c) => c.id));
for (const c of CHAMPIONS) {
  c.counters = c.counters.filter((id) => _ids.has(id));
  c.synergies = c.synergies.filter((id) => _ids.has(id));
}

const ROLES = ["TOP", "JUNGLE", "MID", "ADC", "SUPPORT"];
const ROLE_LABEL = {
  TOP: "Top", JUNGLE: "Jungle", MID: "Mid", ADC: "ADC", SUPPORT: "Support",
};
