// Admiralty Contract System for Pirate Hunter
// Pure contract generation, reward scaling, progress helpers, and defensive save validation.

export const CONTRACT_TYPES = Object.freeze({
  PIRATE_HUNT: 'pirate_hunt',
  SALVAGE_RECOVERY: 'salvage_recovery',
  CONVOY_ESCORT: 'convoy_escort',
  BOSS_HUNT: 'boss_hunt',
  CREW_RESCUE: 'crew_rescue',
  FORT_ASSAULT: 'fort_assault',
  RECON_PATROL: 'recon_patrol',
});

const VALID_TYPES = new Set(Object.values(CONTRACT_TYPES));

const TYPE_META = {
  [CONTRACT_TYPES.PIRATE_HUNT]: {
    icon: '⚔',
    shortLabel: 'PIRATES',
    minTarget: 1,
    maxTarget: 12,
    titles: ['Corsair Sweep', 'Raider Suppression', 'Black Flag Hunt'],
  },
  [CONTRACT_TYPES.SALVAGE_RECOVERY]: {
    icon: '🧰',
    shortLabel: 'SALVAGE',
    minTarget: 1,
    maxTarget: 10,
    titles: ['Admiralty Salvage', 'Wreckage Charter', 'Prize Recovery'],
  },
  [CONTRACT_TYPES.CONVOY_ESCORT]: {
    icon: '📦',
    shortLabel: 'CONVOY',
    minTarget: 1,
    maxTarget: 3,
    titles: ['Royal Convoy Charter', 'Merchant Safe Passage', 'Trade Lane Guard'],
  },
  [CONTRACT_TYPES.BOSS_HUNT]: {
    icon: '💀',
    shortLabel: 'DREAD BRIG',
    minTarget: 1,
    maxTarget: 3,
    titles: ['Dread Brig Bounty', 'Corsair Flagship Hunt', 'Ironclad Takedown'],
  },
  [CONTRACT_TYPES.CREW_RESCUE]: {
    icon: '🆘',
    shortLabel: 'RESCUE',
    minTarget: 1,
    maxTarget: 5,
    titles: ['Shipwreck Survivors', 'Castaway Rescue', 'Distress Flare Run'],
  },
  [CONTRACT_TYPES.FORT_ASSAULT]: {
    icon: '🏰',
    shortLabel: 'FORT',
    minTarget: 1,
    maxTarget: 2,
    titles: ['Pirate Fort Assault', 'Bastion Bombardment', 'Silence the Battery'],
  },
  [CONTRACT_TYPES.RECON_PATROL]: {
    icon: '🧭',
    shortLabel: 'RECON',
    minTarget: 2,
    maxTarget: 4,
    titles: ['Archipelago Recon', 'Charting Patrol', 'Scout the Shoals'],
  },
};

function clampInt(val, min, max) {
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function roundTo(val, step) {
  return Math.max(step, Math.round(val / step) * step);
}

export function buildContractObjective(type, target) {
  switch (type) {
    case CONTRACT_TYPES.PIRATE_HUNT:
      return `Sink ${target} pirate ship${target === 1 ? '' : 's'}`;
    case CONTRACT_TYPES.SALVAGE_RECOVERY:
      return `Recover ${target} salvage crate${target === 1 ? '' : 's'}`;
    case CONTRACT_TYPES.CONVOY_ESCORT:
      return target === 1
        ? 'Escort merchant convoy to Port Royal'
        : `Escort ${target} merchant convoys to Port Royal`;
    case CONTRACT_TYPES.BOSS_HUNT:
      return target === 1
        ? 'Sink a Dread Pirate Flagship'
        : `Sink ${target} Dread Pirate Flagships`;
    case CONTRACT_TYPES.CREW_RESCUE:
      return `Rescue ${target} stranded crew raft${target === 1 ? '' : 's'}`;
    case CONTRACT_TYPES.FORT_ASSAULT:
      return target === 1
        ? 'Destroy a Hostile Pirate Fort'
        : `Destroy ${target} Hostile Pirate Forts`;
    case CONTRACT_TYPES.RECON_PATROL:
      return `Sail through ${target} naval recon buoys`;
    default:
      return 'Complete Admiralty orders';
  }
}

export function getContractIcon(type) {
  return TYPE_META[type]?.icon || '📜';
}

export function computeContractRewards(type, target, wave, rankIdx) {
  const safeWave = clampInt(Number.isFinite(wave) ? wave : 1, 1, 999);
  const safeRank = clampInt(Number.isFinite(rankIdx) ? rankIdx : 0, 0, 3);
  const waveFactor = Math.min(safeWave - 1, 10);
  const goldScale = 1 + waveFactor * 0.15 + safeRank * 0.25;
  const xpScale = 1 + waveFactor * 0.08 + safeRank * 0.15;

  let baseGold = 150;
  let baseXp = 35;

  if (type === CONTRACT_TYPES.PIRATE_HUNT) {
    baseGold = 110 + target * 35;
    baseXp = 24 + target * 8;
  } else if (type === CONTRACT_TYPES.SALVAGE_RECOVERY) {
    baseGold = 120 + target * 40;
    baseXp = 25 + target * 10;
  } else if (type === CONTRACT_TYPES.BOSS_HUNT) {
    baseGold = 250 * target;
    baseXp = 55 * target;
  } else if (type === CONTRACT_TYPES.CONVOY_ESCORT) {
    // Bonus payout on top of the merchant convoy's base arrival gold/XP
    baseGold = 170 * target;
    baseXp = 45 * target;
  } else if (type === CONTRACT_TYPES.CREW_RESCUE) {
    baseGold = 135 + target * 55;
    baseXp = 40 + target * 18;
  } else if (type === CONTRACT_TYPES.FORT_ASSAULT) {
    baseGold = 280 * target;
    baseXp = 90 * target;
  } else if (type === CONTRACT_TYPES.RECON_PATROL) {
    baseGold = 110 + target * 45;
    baseXp = 35 + target * 15;
  }

  return {
    rewardGold: clampInt(roundTo(baseGold * goldScale, 10), 50, 2500),
    rewardXp: clampInt(roundTo(baseXp * xpScale, 5), 15, 500),
  };
}

function createContractOffer(type, wave, rankIdx, seed) {
  const safeWave = clampInt(Number.isFinite(wave) ? wave : 1, 1, 999);
  const safeRank = clampInt(Number.isFinite(rankIdx) ? rankIdx : 0, 0, 3);
  const meta = TYPE_META[type];

  let target = 1;
  if (type === CONTRACT_TYPES.PIRATE_HUNT) {
    target = clampInt(2 + Math.floor((safeWave + safeRank) / 2), 2, 6);
  } else if (type === CONTRACT_TYPES.SALVAGE_RECOVERY) {
    target = clampInt(2 + Math.floor((safeWave + safeRank) / 3), 2, 5);
  } else if (type === CONTRACT_TYPES.CREW_RESCUE) {
    target = clampInt(2 + Math.floor(safeRank / 2), 2, 3);
  } else if (type === CONTRACT_TYPES.RECON_PATROL) {
    target = 3;
  } else {
    target = 1;
  }

  const titleIdx = Math.abs(safeWave + safeRank + seed) % meta.titles.length;
  const { rewardGold, rewardXp } = computeContractRewards(type, target, safeWave, safeRank);

  return {
    id: `${type}_w${safeWave}_r${safeRank}_s${seed}`,
    type,
    title: meta.titles[titleIdx],
    objective: buildContractObjective(type, target),
    shortLabel: meta.shortLabel,
    target,
    progress: 0,
    rewardGold,
    rewardXp,
    status: 'active',
    waveAccepted: safeWave,
    rankAccepted: safeRank,
  };
}

/**
 * Generates 3 distinct, readable Admiralty contract offers using existing game activities.
 * - Slot 1: Pirate Hunt (combat progression)
 * - Slot 2: Salvage Recovery (debris collection & navigation)
 * - Slot 3: Convoy Escort on Wave 1; alternates Boss Hunt / Convoy Escort on Wave 2+
 */
export function generateContractBoard(wave, rankIdx, completedCount = 0, lastCompletedType = null) {
  const safeWave = clampInt(Number.isFinite(wave) ? wave : 1, 1, 999);
  const safeRank = clampInt(Number.isFinite(rankIdx) ? rankIdx : 0, 0, 3);
  const seed = clampInt(Number.isFinite(completedCount) ? completedCount : 0, 0, 100000);

  // Slot 1: Crew Rescue / Recon Patrol (always showcases exploration & rescue missions!)
  const exploreType = lastCompletedType === CONTRACT_TYPES.CREW_RESCUE
    ? CONTRACT_TYPES.RECON_PATROL
    : (lastCompletedType === CONTRACT_TYPES.RECON_PATROL
        ? CONTRACT_TYPES.CREW_RESCUE
        : (seed % 2 === 0 ? CONTRACT_TYPES.CREW_RESCUE : CONTRACT_TYPES.RECON_PATROL));

  // Slot 2: Pirate Hunt / Salvage Recovery
  const huntType = lastCompletedType === CONTRACT_TYPES.PIRATE_HUNT
    ? CONTRACT_TYPES.SALVAGE_RECOVERY
    : CONTRACT_TYPES.PIRATE_HUNT;

  // Slot 3: Fort Assault (or Convoy Escort if just did Fort Assault)
  const assaultType = lastCompletedType === CONTRACT_TYPES.FORT_ASSAULT
    ? CONTRACT_TYPES.CONVOY_ESCORT
    : CONTRACT_TYPES.FORT_ASSAULT;

  // Slot 4: Convoy Escort / Boss Hunt
  let fourthType = CONTRACT_TYPES.CONVOY_ESCORT;
  if (safeWave >= 2 || safeRank >= 1) {
    fourthType = lastCompletedType === CONTRACT_TYPES.BOSS_HUNT
      ? CONTRACT_TYPES.CONVOY_ESCORT
      : CONTRACT_TYPES.BOSS_HUNT;
  }
  if (fourthType === assaultType) {
    fourthType = CONTRACT_TYPES.SALVAGE_RECOVERY;
  }

  return [
    createContractOffer(exploreType, safeWave, safeRank, seed),
    createContractOffer(huntType, safeWave, safeRank, seed),
    createContractOffer(assaultType, safeWave, safeRank, seed),
    createContractOffer(fourthType, safeWave, safeRank, seed),
  ];
}

export function cloneOfferAsActive(offer) {
  if (!offer || typeof offer !== 'object') return null;
  return {
    id: String(offer.id),
    type: offer.type,
    title: String(offer.title),
    objective: String(offer.objective),
    shortLabel: String(offer.shortLabel),
    target: offer.target,
    progress: 0,
    rewardGold: offer.rewardGold,
    rewardXp: offer.rewardXp,
    status: 'active',
    waveAccepted: offer.waveAccepted,
    rankAccepted: offer.rankAccepted,
  };
}

/**
 * Advances an active contract when a matching real game event occurs.
 * Returns { changed, completedNow } without mutating non-matching or already-ready contracts.
 */
export function advanceContractProgress(contract, eventType, amount = 1) {
  if (!contract || contract.status !== 'active' || contract.type !== eventType) {
    return { changed: false, completedNow: false };
  }
  const inc = Number.isFinite(amount) ? Math.max(0, Math.floor(amount)) : 0;
  if (inc <= 0) return { changed: false, completedNow: false };

  const prev = contract.progress;
  const next = Math.min(contract.target, prev + inc);
  if (next === prev) {
    return { changed: false, completedNow: false };
  }

  contract.progress = next;
  if (contract.progress >= contract.target) {
    contract.status = 'ready_to_claim';
    return { changed: true, completedNow: true };
  }
  return { changed: true, completedNow: false };
}

/**
 * Defensively validates and sanitizes a contract object loaded from localStorage.
 * Returns null for missing, corrupted, already-claimed, or invalid contract payloads.
 */
export function sanitizeSavedContract(raw, fallbackWave = 1, fallbackRankIdx = 0) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const type = raw.type;
  if (typeof type !== 'string' || !VALID_TYPES.has(type)) return null;

  const meta = TYPE_META[type];
  if (!Number.isFinite(raw.target)) return null;
  const target = clampInt(raw.target, meta.minTarget, meta.maxTarget);
  if (target < meta.minTarget) return null;

  if (raw.status !== 'active' && raw.status !== 'ready_to_claim') return null;

  const rawProgress = Number.isFinite(raw.progress) ? raw.progress : 0;
  const progress = clampInt(rawProgress, 0, target);

  // Enforce strict invariant: ready_to_claim iff progress === target
  const status = progress >= target ? 'ready_to_claim' : 'active';

  const waveAccepted = Number.isFinite(raw.waveAccepted)
    ? clampInt(raw.waveAccepted, 1, 999)
    : clampInt(fallbackWave, 1, 999);
  const rankAccepted = Number.isFinite(raw.rankAccepted)
    ? clampInt(raw.rankAccepted, 0, 3)
    : clampInt(fallbackRankIdx, 0, 3);

  const canonical = computeContractRewards(type, target, waveAccepted, rankAccepted);
  const rewardGold = Number.isFinite(raw.rewardGold) && raw.rewardGold > 0
    ? clampInt(raw.rewardGold, 50, 2500)
    : canonical.rewardGold;
  const rewardXp = Number.isFinite(raw.rewardXp) && raw.rewardXp > 0
    ? clampInt(raw.rewardXp, 15, 500)
    : canonical.rewardXp;

  const title =
    typeof raw.title === 'string' && raw.title.trim().length > 0
      ? raw.title.trim().slice(0, 48)
      : meta.titles[0];

  const objective =
    typeof raw.objective === 'string' && raw.objective.trim().length > 0
      ? raw.objective.trim().slice(0, 72)
      : buildContractObjective(type, target);

  const shortLabel =
    typeof raw.shortLabel === 'string' && raw.shortLabel.trim().length > 0
      ? raw.shortLabel.trim().slice(0, 16)
      : meta.shortLabel;

  const id =
    typeof raw.id === 'string' && raw.id.trim().length > 0
      ? raw.id.trim().slice(0, 64)
      : `${type}_w${waveAccepted}_r${rankAccepted}_loaded`;

  return {
    id,
    type,
    title,
    objective,
    shortLabel,
    target,
    progress,
    rewardGold,
    rewardXp,
    status,
    waveAccepted,
    rankAccepted,
  };
}
