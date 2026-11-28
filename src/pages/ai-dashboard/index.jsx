import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Header from '../../components/ui/Header';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import { REGIONS, allRegions, allCrops, getCrop } from '../../services/agriculture/cropDatabase';
import {
  bestCrop, allCropsRanked, predictYield, predictProfit,
  predictWaterNeed, predictDiseaseRisk, predictPestRisk,
  predictHarvestDate, predictSustainability, recommend,
} from '../../services/agriculture/predictionEngine';
import PredictionCard from './components/PredictionCard';
import { CropComparisonChart, EnvironmentalRadar, YieldTrendChart } from './components/Charts';

const DEFAULT_ENV = {
  temp: 25,
  rainfall: 600,
  soil: 'alluvial',
  ph: 6.5,
  season: 'kharif',
  humidity: 60,
  farmSize: 1,
};

const soilOptions = ['alluvial', 'black', 'red', 'loamy', 'sandy', 'sandy-loam'];

const AIDashboard = () => {
  const [env, setEnv] = useState(DEFAULT_ENV);
  const [selectedCropId, setSelectedCropId] = useState(null);

  const ranked = useMemo(() => recommend(env), [env]);
  const top = ranked[0];
  const selectedCrop = selectedCropId ? getCrop(selectedCropId) : top?.crop;

  const updateEnv = (key, val) => setEnv((prev) => ({ ...prev, [key]: val }));

  const applyRegion = (regionId) => {
    const r = REGIONS[regionId];
    if (!r) return;
    setEnv((prev) => ({ ...prev, temp: r.temp, rainfall: r.rainfall, soil: r.soil }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center space-x-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
              <Icon name="LayoutDashboard" size={22} className="text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">AI Intelligence Dashboard</h1>
          </div>
          <p className="text-gray-600">Live agronomic predictions powered by real scientific models. Adjust your farm parameters to get instant recommendations.</p>
        </motion.div>

        {/* Environment Input Panel */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 shadow-sm mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <Icon name="Sliders" size={18} className="text-primary" />
              <span>Farm Environment Parameters</span>
            </h2>
            <div className="flex items-center space-x-2">
              <select
                value=""
                onChange={(e) => applyRegion(e.target.value)}
                className="text-sm border border-gray-300 rounded-lg px-3 py-2 bg-white text-gray-700 focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none"
              >
                <option value="">Quick-select region…</option>
                {allRegions().map((r) => (
                  <option key={r.name} value={Object.keys(REGIONS).find(k => REGIONS[k].name === r.name)}>{r.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Temperature (°C)</label>
              <input type="number" value={env.temp} min="0" max="50"
                onChange={(e) => updateEnv('temp', Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Rainfall (mm)</label>
              <input type="number" value={env.rainfall} min="0" max="3000"
                onChange={(e) => updateEnv('rainfall', Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Soil Type</label>
              <select value={env.soil} onChange={(e) => updateEnv('soil', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none">
                {soilOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Soil pH</label>
              <input type="number" step="0.1" value={env.ph} min="4" max="9"
                onChange={(e) => updateEnv('ph', Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Season</label>
              <select value={env.season} onChange={(e) => updateEnv('season', e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none">
                <option value="kharif">Kharif</option>
                <option value="rabi">Rabi</option>
                <option value="zaid">Zaid</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1 block">Humidity (%)</label>
              <input type="number" value={env.humidity} min="0" max="100"
                onChange={(e) => updateEnv('humidity', Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary/30 focus:border-primary outline-none" />
            </div>
          </div>
        </motion.div>

        {/* Prediction Cards */}
        {top && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
            <PredictionCard title="Best Crop" value={top.crop.name} icon="Sprout" color="primary" delay={0.05} subtitle={`${top.score}% suitability`} />
            <PredictionCard title="Expected Yield" value={predictYield(top.crop, env).toFixed(2)} unit="t/ha" icon="Wheat" color="success" delay={0.1} />
            <PredictionCard title="Expected Profit" value={`₹${(predictProfit(top.crop, env, env.farmSize) / 1000).toFixed(1)}K`} unit="/ha" icon="IndianRupee" color="accent" delay={0.15} />
            <PredictionCard title="Water Need" value={predictWaterNeed(top.crop, env)} unit="mm" icon="Droplets" color="secondary" delay={0.2} />
            <PredictionCard title="Disease Risk" value={predictDiseaseRisk(top.crop, env)} unit="%" icon="ShieldAlert" color={predictDiseaseRisk(top.crop, env) > 60 ? 'error' : 'warning'} delay={0.25} />
            <PredictionCard title="Pest Risk" value={predictPestRisk(top.crop, env)} unit="%" icon="Bug" color={predictPestRisk(top.crop, env) > 60 ? 'error' : 'warning'} delay={0.3} />
            <PredictionCard title="Harvest Date" value={predictHarvestDate(top.crop)} icon="Calendar" color="primary" delay={0.35} />
            <PredictionCard title="Sustainability" value={predictSustainability(top.crop, env)} unit="/100" icon="Leaf" color="success" delay={0.4} />
          </div>
        )}

        {/* Explainability Section */}
        {top && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-gray-200 shadow-sm mb-8"
          >
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center space-x-2">
              <Icon name="Brain" size={18} className="text-primary" />
              <span>AI Explainability — Why {top.crop.name}?</span>
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {Object.entries(top.explainability).map(([key, val]) => (
                <div key={key} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
                  <div className="text-sm font-medium text-gray-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</div>
                  <div className="text-lg font-bold text-primary mt-1">{val}</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <CropComparisonChart env={env} delay={0.35} />
          <EnvironmentalRadar env={env} crop={selectedCrop} delay={0.4} />
        </div>
        <div className="mb-8">
          <YieldTrendChart crop={selectedCrop} env={env} delay={0.45} />
        </div>

        {/* Crop Ranking Table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden"
        >
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center space-x-2">
              <Icon name="ListOrdered" size={18} className="text-primary" />
              <span>Full Crop Ranking</span>
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Rank</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Crop</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-6 py-3">Season</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Suitability</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Yield (t/ha)</th>
                  <th className="text-right text-xs font-medium text-gray-500 uppercase px-6 py-3">Profit (₹/ha)</th>
                  <th className="text-center text-xs font-medium text-gray-500 uppercase px-6 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {ranked.map((r, i) => (
                  <tr
                    key={r.crop.id}
                    className={`hover:bg-primary/5 transition-colors cursor-pointer ${selectedCropId === r.crop.id ? 'bg-primary/5' : ''}`}
                    onClick={() => setSelectedCropId(r.crop.id)}
                  >
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold ${i === 0 ? 'bg-ranking-gold text-white' : i === 1 ? 'bg-ranking-silver text-white' : i === 2 ? 'bg-ranking-bronze text-white' : 'bg-gray-100 text-gray-600'}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-900">{r.crop.name}</td>
                    <td className="px-6 py-4 text-gray-600 capitalize">{r.crop.season}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <div className="w-20 bg-gray-100 rounded-full h-2">
                          <div className="bg-primary h-2 rounded-full" style={{ width: `${r.score}%` }} />
                        </div>
                        <span className="text-sm font-medium text-gray-700">{r.score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-gray-700">{r.yieldT.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right text-gray-700">₹{r.profit.toLocaleString('en-IN')}</td>
                    <td className="px-6 py-4 text-center">
                      <Icon name={selectedCropId === r.crop.id ? 'ChevronUp' : 'ChevronDown'} size={16} className="text-gray-400 inline" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Links */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          <Link to="/crop-championship-center-interactive-rankings">
            <Button type="button" variant="outline" fullWidth iconName="Trophy" iconPosition="left" className="justify-center">Crop Rankings</Button>
          </Link>
          <Link to="/treatment-rankings-fertilizer-pesticide-intelligence">
            <Button type="button" variant="outline" fullWidth iconName="Beaker" iconPosition="left" className="justify-center">Treatment Intelligence</Button>
          </Link>
          <Link to="/regional-intelligence-center-location-specific-insights">
            <Button type="button" variant="outline" fullWidth iconName="MapPin" iconPosition="left" className="justify-center">Regional Insights</Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AIDashboard;
