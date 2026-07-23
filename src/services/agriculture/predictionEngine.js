// Real agronomic prediction engine — scientific formulas, not mock ML.
import { CROPS, REGIONS } from './cropDatabase';

const clamp = (v, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

// Temperature suitability (bell curve around optimal range)
function tempScore(temp, { min, max }) {
  const mid = (min + max) / 2;
  const spread = (max - min) / 2 || 5;
  const d = Math.abs(temp - mid) / spread;
  return clamp(100 * Math.exp(-(d * d) / 2));
}

function rainfallScore(rain, { min, max }) {
  if (rain < min) return clamp((rain / min) * 100);
  if (rain > max) return clamp(100 - ((rain - max) / max) * 50);
  return 100;
}

function soilScore(soil, cropSoils) {
  return cropSoils.includes(soil) ? 100 : 60;
}

function phScore(ph, { min, max }) {
  if (ph >= min && ph <= max) return 100;
  const d = ph < min ? min - ph : ph - max;
  return clamp(100 - d * 15);
}

function seasonScore(cropSeason, farmSeason) {
  return cropSeason === farmSeason ? 100 : 40;
}

// Composite suitability 0-100
export function suitabilityScore(crop, env) {
  const t = tempScore(env.temp, crop.optimalTemp) * 0.3;
  const r = rainfallScore(env.rainfall, crop.optimalRainfall) * 0.25;
  const s = soilScore(env.soil, crop.soilTypes) * 0.2;
  const p = phScore(env.ph, crop.optimalpH) * 0.15;
  const se = seasonScore(crop.season, env.season) * 0.1;
  return Math.round(t + r + s + p + se);
}

// Yield prediction (t/ha) adjusted by environment
export function predictYield(crop, env) {
  const score = suitabilityScore(crop, env) / 100;
  const tempAdj = tempScore(env.temp, crop.optimalTemp) / 100;
  const rainAdj = rainfallScore(env.rainfall, crop.optimalRainfall) / 100;
  const factor = (score * 0.5 + tempAdj * 0.25 + rainAdj * 0.25);
  return Math.round(crop.baseYield * factor * 100) / 100;
}

// Profit prediction (₹/ha)
export function predictProfit(crop, env, farmSize = 1) {
  const y = predictYield(crop, env); // t/ha
  const yieldQ = y * 10; // quintals/ha
  const revenue = yieldQ * crop.marketPrice;
  const inputCost = (crop.nitrogen * 12 + crop.phosphorus * 28 + crop.potassium * 18) + 8000;
  const waterCost = crop.waterNeed * 0.5;
  const laborCost = 12000;
  const totalCost = inputCost + waterCost + laborCost;
  const profit = (revenue - totalCost) * farmSize;
  return Math.round(profit);
}

// Water requirement (mm) adjusted for rainfall deficit
export function predictWaterNeed(crop, env) {
  const deficit = Math.max(0, crop.waterNeed - env.rainfall);
  return Math.round(crop.waterNeed - deficit * 0.6);
}

// Disease risk 0-100
export function predictDiseaseRisk(crop, env) {
  const base = crop.diseaseRisk.base;
  const humidityFactor = (env.humidity ?? 60) / 100 * crop.diseaseRisk.factors.humidity * 100;
  const tempFactor = (env.temp - crop.optimalTemp.min) / 10 * crop.diseaseRisk.factors.temp * 100;
  return clamp(Math.round(base + humidityFactor + tempFactor));
}

// Pest risk 0-100
export function predictPestRisk(crop, env) {
  const base = crop.pestRisk.base;
  const humidityFactor = (env.humidity ?? 60) / 100 * crop.pestRisk.factors.humidity * 100;
  const tempFactor = (env.temp - crop.optimalTemp.min) / 10 * crop.pestRisk.factors.temp * 100;
  return clamp(Math.round(base + humidityFactor + tempFactor));
}

// Harvest date from sowing date
export function predictHarvestDate(crop, sowingDate = new Date()) {
  const d = new Date(sowingDate);
  d.setDate(d.getDate() + crop.growthDays);
  return d.toISOString().split('T')[0];
}

// Sustainability score 0-100
export function predictSustainability(crop, env) {
  const water = clamp(100 - (crop.waterNeed / 600) * 60);
  const carbon = clamp((crop.carbonSeq / 0.6) * 100);
  const chemical = clamp(100 - ((crop.nitrogen + crop.phosphorus + crop.potassium) / 200) * 50);
  return Math.round(water * 0.4 + carbon * 0.3 + chemical * 0.3);
}

// Fertilizer recommendation based on NPK deficit vs crop requirement
export function recommendFertilizer(crop, env, soilNutrients = { n: 0, p: 0, k: 0 }) {
  const nDeficit = Math.max(0, crop.nitrogen - soilNutrients.n);
  const pDeficit = Math.max(0, crop.phosphorus - soilNutrients.p);
  const kDeficit = Math.max(0, crop.potassium - soilNutrients.k);
  // Common fertilizer sources
  const urea = nDeficit > 0 ? Math.round((nDeficit / 0.46) * 10) / 10 : 0; // urea is 46% N
  const ssp = pDeficit > 0 ? Math.round((pDeficit / 0.16) * 10) / 10 : 0; // SSP is 16% P
  const mop = kDeficit > 0 ? Math.round((kDeficit / 0.60) * 10) / 10 : 0; // MOP is 60% K
  const totalCost = Math.round(urea * 270 + ssp * 350 + mop * 1700); // ₹/bag approx
  return {
    urea, ssp, mop,
    nDeficit, pDeficit, kDeficit,
    totalCost,
    explanation: `Apply ${urea} kg urea, ${ssp} kg SSP, ${mop} kg MOP to meet NPK deficits for ${crop.name}.`,
  };
}

// Full recommendation with explainability
export function recommend(env) {
  return allCropsRanked(env).map((r) => ({
    ...r,
    explainability: {
      tempFit: `${Math.round(tempScore(env.temp, r.crop.optimalTemp))}% temp match`,
      rainFit: `${Math.round(rainfallScore(env.rainfall, r.crop.optimalRainfall))}% rainfall match`,
      soilFit: `${soilScore(env.soil, r.crop.soilTypes)}% soil match`,
    },
  }));
}

export function allCropsRanked(env) {
  return Object.values(CROPS)
    .map((crop) => {
      const score = suitabilityScore(crop, env);
      const yieldT = predictYield(crop, env);
      const profit = predictProfit(crop, env);
      return { crop, score, yieldT, profit };
    })
    .sort((a, b) => b.score - a.score);
}

export function bestCrop(env) {
  return allCropsRanked(env)[0];
}
