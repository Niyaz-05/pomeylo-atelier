/**
 * A school-level model of photosynthesis in one leaf. All amounts are relative (0 to 1), made to show
 * the ideas taught in NCERT (Class 7 nutrition in plants, Class 10 life processes, Class 11
 * photosynthesis): the rate is held back by whatever is in shortest supply (Blackman's law of limiting
 * factors), stomata open in light and close when the leaf runs short of water, and the leaf respires
 * day and night. It is not a measurement of any real plant.
 */
export interface LeafInput {
  /** Sunlight, 0 (night) to 1 (bright noon). */
  light: number;
  /** Carbon dioxide in the air, 0 to 1 (about 0.4 stands for today's air). */
  co2: number;
  /** Water in the soil, 0 (dry) to 1 (well watered). */
  water: number;
}

export type LimitingFactor = 'light' | 'co2' | 'water' | 'none';

export interface LeafState {
  /** How wide the stomata are, 0 closed to 1 fully open. */
  stomata: number;
  /** Rate of photosynthesis, 0 to 1. */
  rate: number;
  /** Steady rate of respiration (relative to the same scale). */
  respiration: number;
  /** Net oxygen leaving the leaf; negative means oxygen is taken in. */
  netOxygen: number;
  /** Water lost through the stomata. */
  transpiration: number;
  limiting: LimitingFactor;
}

export const RESPIRATION = 0.08;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** A curve that rises fast and then levels off, scaled so that full supply gives 1. */
const saturate = (x: number, half: number) => (x / (x + half)) * (1 + half);

export function stomataOpening(light: number, water: number): number {
  // Guard cells need light to open, and water to stay swollen.
  const byLight = clamp(light / 0.25);
  const byWater = clamp((water - 0.1) / 0.5);
  return clamp(byLight * byWater);
}

export function leafState(input: LeafInput): LeafState {
  const light = clamp(input.light), co2 = clamp(input.co2), water = clamp(input.water);
  const stomata = stomataOpening(light, water);
  const lightCapacity = saturate(light, 0.35);
  // Carbon dioxide only reaches the cells through open stomata (a little diffuses even when nearly shut).
  const co2Capacity = saturate(co2 * (0.1 + 0.9 * stomata), 0.35);
  const waterCapacity = saturate(water, 0.15);
  const rate = clamp(Math.min(lightCapacity, co2Capacity, waterCapacity));

  let limiting: LimitingFactor = 'none';
  if (rate < 0.9) {
    // Closed stomata caused by thirst are a water problem, even though CO2 is what runs short.
    const co2IsLowest = co2Capacity <= lightCapacity && co2Capacity <= waterCapacity;
    const thirsty = water < 0.6 && stomataOpening(light, 1) > stomata;
    if (light < 0.02 || (lightCapacity <= co2Capacity && lightCapacity <= waterCapacity)) limiting = 'light';
    else if ((co2IsLowest && thirsty) || waterCapacity <= Math.min(lightCapacity, co2Capacity)) limiting = 'water';
    else limiting = 'co2';
  }
  return { stomata, rate, respiration: RESPIRATION, netOxygen: rate - RESPIRATION, transpiration: stomata * water, limiting };
}
