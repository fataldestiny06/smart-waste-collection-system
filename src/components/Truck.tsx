import React from 'react';
import { motion } from 'framer-motion';

interface TruckIconProps {
  x: number;
  y: number;
  loadPercentage: number;
}

const TruckIconComponent: React.FC<TruckIconProps> = ({ x, y, loadPercentage }) => {
  return (
    <motion.g
      initial={false}
      animate={{ x, y }}
      transition={{ duration: 0.35, ease: 'linear' }}
    >
      <title>Truck - load {Math.round(loadPercentage)}%</title>
      <rect x="-15" y="-10" width="30" height="20" rx="3" fill="#38bdf8" />
      <rect x="10" y="-5" width="10" height="15" rx="2" fill="#0f172a" />
      <circle cx="-8" cy="12" r="4" fill="#0f172a" />
      <circle cx="12" cy="12" r="4" fill="#0f172a" />
      <rect x="-12" y="-6" width="20" height="4" rx="1" fill="#0f172a" />
      <rect
        x="-12"
        y="-6"
        width={Math.max(0, Math.min(20, 20 * (loadPercentage / 100)))}
        height="4"
        rx="1"
        fill={loadPercentage >= 100 ? '#f87171' : '#4ade80'}
      />
    </motion.g>
  );
};

export const TruckIcon = React.memo(TruckIconComponent);
