import { DEFAULT_SEED, defaultRules } from '../config/rules';
import type { ShootBrief } from '../domain/types';

/** Briefs the drawer prefills and the committed transcripts are built from. */
export const DEMO_SEED = DEFAULT_SEED;

export const ARRI_BRIEF: ShootBrief = {
  shootDays: 2,
  maxBudgetPerDay: 2800,
  daysUntilShoot: 6,
  notes: 'Stage prep the morning prior. Two 10-hour days.'
};

export const APEX_BRIEF: ShootBrief = {
  shootDays: 2,
  maxBudgetPerDay: 1480,
  daysUntilShoot: 2,
  notes: 'Load-in tomorrow night. Shoot the day after.'
};

export const NIGHTHAWK_BRIEF: ShootBrief = {
  shootDays: 1,
  maxBudgetPerDay: 820,
  daysUntilShoot: 3,
  notes: ''
};

export const DEMO_RULES = defaultRules();
