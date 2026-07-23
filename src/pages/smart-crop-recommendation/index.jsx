import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { REGIONS, allRegions, getCrop, allCrops } from '../../services/agriculture/cropDatabase';
import {
  recommend, predictYield, predictProfit, predictWaterNeed,
  predictDiseaseRisk, predictPestRisk, predictHarvestDate,
  predictSustainability, recommendFertilizer,
} from '../../services/agriculture/predictionEngine';

const soilOptions = ['alluvial', 'black', 'red', 'loamy', 'sandy', 'sandy-loam'];

const SmartCropRecommendation = () => {
  const [form, setForm] = useState({
    temp: 25, rainfall: 600, soil: 'alluvial', ph: 6.5,
    season: 'kharif', humidity: 60, farmSize: 1,
    sowingDate: new Date().toISOString().split('T')[0],
    soilN: 0, soilP: 0, soilK: 0,
  });
  const [showResults, setShowResults] = useState(false);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const env = useMemo(() => ({
    temp: form.temp, rainfall: form.rainfall, soil: form.soil,
    ph: form.ph, season: form.season, humidity: form.humidity,
  }), [form]);

  const ranked = useMemo(() => recommend(env), [env]);
  const top = ranked[0];
  const second = ranked[1];
  const third = ranked[2];

  const fertilizer = useMemo(() => {
    if (!top) return null;
    return recommendFertilizer(top.crop, env, { n: form.soilN, p: form.soilP, k: form.soilK });
  }, [top, env, form]);

  const applyRegion = (rid) => {
    const r = REGIONS[rid];
    if (r) setForm((p) => ({ ...p, temp: r.temp, rainfall: r.rainfall, soil: r.soil }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowResults(true);
  };

  const inputClass = "w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none transition";
  const labelClass = "text-xs font-medium text-gray-500 mb-1.5 block";

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Header />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
              <Icon name="Sprout" size={22} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Smart Crop Recommendation</h1>
          </div>
          <p className="text-gray-600">Enter your farm details to get AI-powered crop recommendations with full explainability.</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 shadow-sm mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900">Farm Details</h2>
            <select value="" onChange={(e) => applyRegion(e.target.value)} className={inputClass + " w-auto"}>
              <option value="">Quick-select region…</option>
              {Object.entries(REGIONS).map(([id, r]) => <option key={id} value={id}>{r.name}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div><label className={labelClass}>Temperature (°C)</label>
              <input type="number" value={form.temp} min="0" max="50" onChange={(e) => update('temp', +e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Rainfall (mm)</label>
              <input type="number" value={form.rainfall} min="0" max="3000" onChange={(e) => update('rainfall', +e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Humidity (%)</label>
              <input type="number" value={form.humidity} min="0" max="100" onChange={(e) => update('humidity', +e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Soil pH</label>
              <input type="number" step="0.1" value={form.ph} min="4" max="9" onChange={(e) => update('ph', +e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Soil Type</label>
              <select value={form.soil} onChange={(e) => update('soil', e.target.value)} className={inputClass}>
                {soilOptions.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div><label className={labelClass}>Season</label>
              <select value={form.season} onChange={(e) => update('season', e.target.value)} className={inputClass}>
                <option value="kharif">Kharif</option><option value="rabi">Rabi</option><option value="zaid">Zaid</option></select></div>
            <div><label className={labelClass}>Farm Size (ha)</label>
              <input type="number" step="0.1" value={form.farmSize} min="0.1" onChange={(e) => update('farmSize', +e.target.value)} className={inputClass} /></div>
            <div><label className={labelClass}>Sowing Date</label>
              <input type="date" value={form.sowingDate} onChange={(e) => update('sowingDate', e.target.value)} className={inputClass} /></div>
          </div>

          <div className="border-t border-gray-100 pt-4 mb-4">
            <h3 className="text-sm font-bold text-gray-700 mb-3">Soil Nutrient Status (NPK)</h3>
            <div className="grid grid-cols-3 gap-4">
              <div><label className={labelClass}>Available N (kg/ha)</label>
                <input type="number" value={form.soilN} min="0" onChange={(e) => update('soilN', +e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass}>Available P (kg/ha)</label>
                <input type="number" value={form.soilP} min="0" onChange={(e) => update('soilP', +e.target.value)} className={inputClass} /></div>
              <div><label className={labelClass}>Available K (kg/ha)</label>
                <input type="number" value={form.soilK} min="0" onChange={(e) => update('soilK', +e.target.value)} className={inputClass} /></div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="default" size="lg" iconName="Sparkles" iconPosition="left">Get Recommendation</Button>
          </div>
        </form>

        <AnimatePresence>
          {showResults && top && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-6">
              {/* Top 3 Recommendations */}
              <div className="grid md:grid-cols-3 gap-4">
                {[top, second, third].filter(Boolean).map((r, i) => (
                  <motion.div key={r.crop.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                    className={`rounded-2xl p-5 border shadow-sm ${i === 0 ? 'bg-gradient-to-br from-primary/10 to-secondary/5 border-primary/30' : 'bg-white border-gray-200'}`}>
                    <div className="flex items-center justify-between mb-3">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold ${i === 0 ? 'bg-ranking-gold text-white' : i === 1 ? 'bg-ranking-silver text-white' : 'bg-ranking-bronze text-white'}`}>{i + 1}</span>
                      {i === 0 && <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-full">RECOMMENDED</span>}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{r.crop.name}</h3>
                    <p className="text-sm text-gray-500">{r.crop.nameHindi} · {r.crop.variety}</p>
                    <div className="mt-3 space-y-1.5 text-sm">
                      <div className="flex justify-between"><span className="text-gray-500">Suitability</span><span className="font-bold text-primary">{r.score}%</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Yield</span><span className="font-medium">{r.yieldT.toFixed(2)} t/ha</span></div>
                      <div className="flex justify-between"><span className="text-gray-500">Profit</span><span className="font-medium">₹{r.profit.toLocaleString('en-IN')}/ha</span></div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Detailed Analysis for Top Crop */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
                  <Icon name="BarChart3" size={18} className="text-primary" /><span>Detailed Analysis — {top.crop.name}</span>
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gray-50 rounded-xl p-4"><div className="text-xs text-gray-500">Water Need</div><div className="text-lg font-bold text-secondary">{predictWaterNeed(top.crop, env)} mm</div></div>
                  <div className="bg-gray-50 rounded-xl p-4"><div className="text-xs text-gray-500">Disease Risk</div><div className={`text-lg font-bold ${predictDiseaseRisk(top.crop, env) > 60 ? 'text-error' : 'text-warning'}`}>{predictDiseaseRisk(top.crop, env)}%</div></div>
                  <div className="bg-gray-50 rounded-xl p-4"><div className="text-xs text-gray-500">Pest Risk</div><div className={`text-lg font-bold ${predictPestRisk(top.crop, env) > 60 ? 'text-error' : 'text-warning'}`}>{predictPestRisk(top.crop, env)}%</div></div>
                  <div className="bg-gray-50 rounded-xl p-4"><div className="text-xs text-gray-500">Sustainability</div><div className="text-lg font-bold text-success">{predictSustainability(top.crop, env)}/100</div></div>
                </div>

                {/* Explainability */}
                <h3 className="text-sm font-bold text-gray-700 mb-3">Why this crop? — AI Explainability</h3>
                <div className="grid md:grid-cols-3 gap-3 mb-6">
                  {Object.entries(top.explainability).map(([k, v]) => (
                    <div key={k} className="bg-primary/5 rounded-xl p-3 border border-primary/10">
                      <div className="text-xs text-gray-500 capitalize">{k.replace(/([A-Z])/g, ' $1').trim()}</div>
                      <div className="text-base font-bold text-primary">{v}</div>
                    </div>
                  ))}
                </div>

                {/* Fertilizer Recommendation */}
                {fertilizer && (
                  <div className="border-t border-gray-100 pt-4">
                    <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center space-x-2">
                      <Icon name="Beaker" size={16} className="text-accent" /><span>Fertilizer Recommendation</span>
                    </h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div className="bg-accent/5 rounded-xl p-3 border border-accent/10"><div className="text-xs text-gray-500">Urea</div><div className="text-base font-bold text-accent">{fertilizer.urea} kg</div></div>
                      <div className="bg-accent/5 rounded-xl p-3 border border-accent/10"><div className="text-xs text-gray-500">SSP</div><div className="text-base font-bold text-accent">{fertilizer.ssp} kg</div></div>
                      <div className="bg-accent/5 rounded-xl p-3 border border-accent/10"><div className="text-xs text-gray-500">MOP</div><div className="text-base font-bold text-accent">{fertilizer.mop} kg</div></div>
                      <div className="bg-accent/5 rounded-xl p-3 border border-accent/10"><div className="text-xs text-gray-500">Est. Cost</div><div className="text-base font-bold text-accent">₹{fertilizer.totalCost}</div></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-3">{fertilizer.explanation}</p>
                  </div>
                )}
              </motion.div>

              {/* Full Ranking Table */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="p-6 border-b border-gray-100"><h2 className="text-lg font-bold text-gray-900">All Crops Ranked</h2></div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50"><tr>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">#</th>
                      <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Crop</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Score</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Yield</th>
                      <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Profit</th>
                    </tr></thead>
                    <tbody className="divide-y divide-gray-100">
                      {ranked.map((r, i) => (
                        <tr key={r.crop.id} className="hover:bg-primary/5 transition-colors">
                          <td className="px-6 py-3 text-sm text-gray-500">{i + 1}</td>
                          <td className="px-6 py-3 font-medium text-gray-900">{r.crop.name}</td>
                          <td className="px-6 py-3 text-right text-sm">{r.score}%</td>
                          <td className="px-6 py-3 text-right text-sm">{r.yieldT.toFixed(2)} t/ha</td>
                          <td className="px-6 py-3 text-right text-sm">₹{r.profit.toLocaleString('en-IN')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default SmartCropRecommendation;
