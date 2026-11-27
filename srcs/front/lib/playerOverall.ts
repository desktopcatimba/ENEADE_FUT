const FIELD_ATTRIBUTE_WEIGHTS: Record<string, number> = {
  acceleration: 1.3,
  aggression: 0.35,
  agility: 0.9,
  balance: 0.7,
  ballcontrol: 1.1,
  composure: 0.8,
  crossing: 0.7,
  curve: 0.35,
  finishing: 0.8,
  headingaccuracy: 0.65,
  interceptions: 0.6,
  jumping: 0.5,
  longpassing: 0.8,
  longshots: 0.55,
  markingawareness: 0.7,
  penalties: 0.25,
  positioning: 0.7,
  reactions: 0.8,
  shortpassing: 0.9,
  shotpower: 0.7,
  slidingtackle: 0.6,
  sprintspeed: 1.3,
  stamina: 0.7,
  standingtackle: 0.8,
  strength: 0.6,
  vision: 0.8,
  volleys: 0.45,
  dribbling: 0.9,
  fkaccuracy: 0.25,
};

const POSITION_ATTRIBUTE_WEIGHTS: Record<string, Record<string, number>> = {
  ST: {
    acceleration: 1.7, ballcontrol: 1.4, dribbling: 1.5, finishing: 2.5,
    headingaccuracy: 1.2, longshots: 1.2, positioning: 2, reactions: 1.4,
    shotpower: 1.5, sprintspeed: 1.8, strength: 0.9, volleys: 1.1,
  },
  CF: {
    ballcontrol: 1.6, dribbling: 1.6, finishing: 2, longpassing: 1.2,
    longshots: 1.2, positioning: 1.7, reactions: 1.4, shortpassing: 1.4,
    shotpower: 1.3, sprintspeed: 1.5, vision: 1.4,
  },
  LW: {
    acceleration: 1.8, ballcontrol: 1.6, crossing: 1.5, dribbling: 2,
    finishing: 1.2, reactions: 1.3, shortpassing: 1.3, sprintspeed: 1.8,
    stamina: 1.1, vision: 1.1,
  },
  RW: {
    acceleration: 1.8, ballcontrol: 1.6, crossing: 1.5, dribbling: 2,
    finishing: 1.2, reactions: 1.3, shortpassing: 1.3, sprintspeed: 1.8,
    stamina: 1.1, vision: 1.1,
  },
  LM: {
    acceleration: 1.6, ballcontrol: 1.4, crossing: 1.7, dribbling: 1.5,
    shortpassing: 1.4, sprintspeed: 1.6, stamina: 1.3, vision: 1.2,
  },
  RM: {
    acceleration: 1.6, ballcontrol: 1.4, crossing: 1.7, dribbling: 1.5,
    shortpassing: 1.4, sprintspeed: 1.6, stamina: 1.3, vision: 1.2,
  },
  CAM: {
    ballcontrol: 1.7, dribbling: 1.4, finishing: 1.1, longpassing: 1.6,
    longshots: 1.1, positioning: 1.3, reactions: 1.4, shortpassing: 1.7,
    vision: 2,
  },
  CM: {
    aggression: 0.9, ballcontrol: 1.5, interceptions: 1.3, longpassing: 1.7,
    positioning: 1.1, reactions: 1.4, shortpassing: 1.8, stamina: 1.5,
    standingtackle: 1.1, vision: 1.6,
  },
  CDM: {
    aggression: 1.2, interceptions: 2, markingawareness: 1.5, reactions: 1.4,
    shortpassing: 1.5, stamina: 1.5, standingtackle: 2, strength: 1.2,
    vision: 1.1,
  },
  CB: {
    aggression: 1.1, headingaccuracy: 1.5, interceptions: 1.5, jumping: 1.3,
    markingawareness: 2.2, reactions: 1.4, slidingtackle: 1.6,
    sprintspeed: 1, standingtackle: 2.2, strength: 1.6,
  },
  LB: {
    acceleration: 1.5, crossing: 1.2, interceptions: 1.2, markingawareness: 1.5,
    reactions: 1.2, slidingtackle: 1.4, sprintspeed: 1.5, stamina: 1.4,
    standingtackle: 1.6,
  },
  RB: {
    acceleration: 1.5, crossing: 1.2, interceptions: 1.2, markingawareness: 1.5,
    reactions: 1.2, slidingtackle: 1.4, sprintspeed: 1.5, stamina: 1.4,
    standingtackle: 1.6,
  },
  LWB: {
    acceleration: 1.5, crossing: 1.5, dribbling: 1.1, interceptions: 1.2,
    markingawareness: 1.3, slidingtackle: 1.2, sprintspeed: 1.6,
    stamina: 1.6, standingtackle: 1.4,
  },
  RWB: {
    acceleration: 1.5, crossing: 1.5, dribbling: 1.1, interceptions: 1.2,
    markingawareness: 1.3, slidingtackle: 1.2, sprintspeed: 1.6,
    stamina: 1.6, standingtackle: 1.4,
  },
};

const GOALKEEPER_ATTRIBUTE_WEIGHTS: Record<string, number> = {
  diving: 2,
  handling: 2,
  kicking: 1.2,
  positioning: 2,
  reflexes: 2.2,
};

function normalizeAttributeKey(key: string) {
  const normalized = key.toLocaleLowerCase().replace(/[^a-z0-9]/g, "");
  const groups = ["attacking", "skill", "movement", "power", "mentality", "defending", "goalkeeping"];
  const prefix = groups.find((group) => normalized.startsWith(group));
  return prefix ? normalized.slice(prefix.length) : normalized;
}

function weightsForPosition(position: string) {
  const isGoalkeeper = position.toUpperCase() === "GK";
  const positionWeights = POSITION_ATTRIBUTE_WEIGHTS[position.toUpperCase()] ?? {};
  return (key: string) => {
    const normalizedKey = normalizeAttributeKey(key);
    if (isGoalkeeper) return GOALKEEPER_ATTRIBUTE_WEIGHTS[normalizedKey] ?? 0;
    return positionWeights[normalizedKey] ?? FIELD_ATTRIBUTE_WEIGHTS[normalizedKey] ?? 0.25;
  };
}

function weightedAttributeRating(attrs: Record<string, number | null>, position: string) {
  const weightFor = weightsForPosition(position);
  const uniqueAttrs = new Map<string, { key: string; value: number }>();
  for (const [key, value] of Object.entries(attrs)) {
    if (typeof value !== "number" || !Number.isFinite(value)) continue;
    uniqueAttrs.set(key.toLocaleLowerCase().replace(/[^a-z0-9]/g, ""), { key, value });
  }

  let total = 0;
  let totalWeight = 0;

  for (const { key, value } of uniqueAttrs.values()) {
    const weight = weightFor(key);
    total += value * weight;
    totalWeight += weight;
  }

  return totalWeight ? total / totalWeight : 0;
}

export function calculateUpdatedOverall(
  currentOverall: number,
  currentAttrs: Record<string, number | null>,
  updatedAttrs: Record<string, number>,
  currentPosition: string,
  updatedPosition = currentPosition,
) {
  const updatedValues: Record<string, number | null> = { ...currentAttrs, ...updatedAttrs };
  const ratingChange = weightedAttributeRating(updatedValues, updatedPosition)
    - weightedAttributeRating(currentAttrs, currentPosition);
  return Math.max(1, Math.min(99, currentOverall + Math.round(ratingChange)));
}

export function calculateFaceStats(attrs: Record<string, number | null>) {
  const groups = {
    pace: ["movementAcceleration", "movementSprintSpeed"],
    shooting: ["attackingFinishing", "powerShotPower", "powerLongShots", "attackingVolleys", "mentalityPositioning", "mentalityPenalties"],
    passing: ["attackingCrossing", "attackingShortPassing", "skillLongPassing", "mentalityVision", "skillCurve", "skillFkAccuracy"],
    dribbling: ["skillDribbling", "skillBallControl", "movementAgility", "movementBalance", "movementReactions"],
    defending: ["defendingMarkingAwareness", "defendingStandingTackle", "defendingSlidingTackle", "mentalityInterceptions", "attackingHeadingAccuracy"],
    physic: ["powerStrength", "powerStamina", "powerJumping", "mentalityAggression"],
  };
  const normalizedAttrs = Object.entries(attrs).map(([key, value]) => [
    key.toLocaleLowerCase().replace(/[^a-z0-9]/g, ""),
    value,
  ] as const);

  return Object.fromEntries(
    Object.entries(groups).map(([faceStat, attributeNames]) => {
      const available = attributeNames
        .map((attributeName) => {
          const normalizedName = attributeName.toLocaleLowerCase();
          const groupedMatch = normalizedAttrs.find(([key]) => key === normalizedName);
          const shortName = normalizedName.replace(/^(attacking|skill|movement|power|mentality|defending|goalkeeping)/, "");
          const match = groupedMatch ?? normalizedAttrs.find(([key]) => key === shortName);
          return match?.[1];
        })
        .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
      const average = available.length
        ? Math.round(available.reduce((sum, value) => sum + value, 0) / available.length)
        : null;
      return [faceStat, average];
    }),
  );
}
