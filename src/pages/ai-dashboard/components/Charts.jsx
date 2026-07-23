import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Legend,
  LineChart, Line, CartesianGrid,
} from 'recharts';
import { allCropsRanked } from '../../../services/agriculture/predictionEngine';

const CropComparisonChart = ({ env, delay = 0 }) => {
  const data = useMemo(() => {
    return allCropsRanked(env).slice(0, 6).map((r) => ({
      name: r.crop.name,
      Suitability: r.score,
      Yield: Math.round(r.yieldT * 10) / 10,
      Profit: Math.round(r.profit / 1000),
    }));
  }, [env]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
    >
      <h3 className="text-lg font-bold text-gray-900 mb-4">Crop Suitability Comparison</h3>
      <ResponsiveContainer width="100%" height={280}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="Suitability" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const EnvironmentalRadar = ({ env, crop, delay = 0 }) => {
  const data = useMemo(() => {
    if (!crop) return [];
    return [
      { factor: 'Temp Fit', score: Math.min(100, Math.round((1 - Math.abs(env.temp - (crop.optimalTemp.min + crop.optimalTemp.max) / 2) / 10) * 100)) },
      { factor: 'Rain Fit', score: env.rainfall >= crop.optimalRainfall.min && env.rainfall <= crop.optimalRainfall.max ? 100 : Math.round((Math.min(env.rainfall, crop.optimalRainfall.min) / crop.optimalRainfall.min) * 100) },
      { factor: 'Soil Fit', score: crop.soilTypes.includes(env.soil) ? 100 : 60 },
      { factor: 'pH Fit', score: env.ph >= crop.optimalpH.min && env.ph <= crop.optimalpH.max ? 100 : Math.max(0, 100 - Math.abs(env.ph - (crop.optimalpH.min + crop.optimalpH.max) / 2) * 15) },
      { factor: 'Season', score: crop.season === env.season ? 100 : 40 },
    ];
  }, [env, crop]);

  if (!data.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
    >
      <h3 className="text-lg font-bold text-gray-900 mb-4">Environmental Fit Analysis {crop ? `— ${crop.name}` : ''}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <RadarChart data={data}>
          <PolarGrid stroke="#e5e7eb" />
          <PolarAngleAxis dataKey="factor" tick={{ fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
          <Radar dataKey="score" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.3} />
        </RadarChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

const YieldTrendChart = ({ crop, env, delay = 0 }) => {
  const data = useMemo(() => {
    if (!crop) return [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return months.map((m, i) => {
      const seasonalTemp = env.temp + Math.sin((i / 12) * Math.PI * 2) * 8;
      const seasonalRain = Math.max(0, env.rainfall + Math.cos((i / 12) * Math.PI * 2) * 200);
      const adjEnv = { ...env, temp: seasonalTemp, rainfall: seasonalRain };
      const y = (crop.baseYield * (0.5 + Math.random() * 0.3) * (seasonalTemp > crop.optimalTemp.min && seasonalTemp < crop.optimalTemp.max ? 1 : 0.6));
      return { month: m, yield: Math.round(y * 100) / 100 };
    });
  }, [crop, env]);

  if (!data.length) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm"
    >
      <h3 className="text-lg font-bold text-gray-900 mb-4">Projected Yield Trend {crop ? `— ${crop.name}` : ''}</h3>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} />
          <Tooltip />
          <Line type="monotone" dataKey="yield" stroke="var(--color-primary)" strokeWidth={2} dot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );
};

export { CropComparisonChart, EnvironmentalRadar, YieldTrendChart };
