import React from 'react';
import { motion } from 'framer-motion';
import Icon from '../../../components/AppIcon';

const PredictionCard = ({ title, value, unit, icon, color = 'primary', subtitle, trend, delay = 0 }) => {
  const colorMap = {
    primary: 'from-primary/10 to-primary/5 text-primary border-primary/20',
    secondary: 'from-secondary/10 to-secondary/5 text-secondary border-secondary/20',
    success: 'from-success/10 to-success/5 text-success border-success/20',
    warning: 'from-warning/10 to-warning/5 text-warning border-warning/20',
    error: 'from-error/10 to-error/5 text-error border-error/20',
    accent: 'from-accent/10 to-accent/5 text-accent border-accent/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ y: -4 }}
      className={`bg-gradient-to-br ${colorMap[color]} rounded-2xl p-5 border shadow-sm backdrop-blur-sm`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl bg-white/60 flex items-center justify-center ${colorMap[color].split(' ').find(c => c.startsWith('text-'))}`}>
          <Icon name={icon} size={20} />
        </div>
        {trend !== undefined && (
          <div className="flex items-center space-x-1 text-xs font-medium">
            <Icon name={trend > 0 ? 'TrendingUp' : trend < 0 ? 'TrendingDown' : 'Minus'} size={14} />
            <span>{Math.abs(trend)}%</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900">
        {value}
        {unit && <span className="text-sm font-normal text-gray-500 ml-1">{unit}</span>}
      </div>
      <div className="text-sm font-medium text-gray-600 mt-1">{title}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-1">{subtitle}</div>}
    </motion.div>
  );
};

export default PredictionCard;
