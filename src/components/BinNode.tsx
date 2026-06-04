import React from 'react';
import type { Node } from '../types';
import { motion } from 'framer-motion';
import { isPredictedOverflow } from '../utils/algorithms';

interface BinNodeProps {
  node: Node;
  isDijkstraCurrent?: boolean;
  isDijkstraVisited?: boolean;
  isTSPSelected?: boolean;
  onClick?: () => void;
}

const BinNodeComponent: React.FC<BinNodeProps> = ({
  node,
  isDijkstraCurrent,
  isDijkstraVisited,
  isTSPSelected,
  onClick
}) => {
  const predictedOverflow = isPredictedOverflow(node);

  let fillColor = '#4ade80';
  if (node.fillLevel >= 100) fillColor = '#f87171';
  else if (node.fillLevel >= 80) fillColor = '#f97316';
  else if (node.fillLevel >= 50) fillColor = '#eab308';

  if (isDijkstraCurrent) fillColor = '#38bdf8';
  else if (isDijkstraVisited) fillColor = '#10b981';
  else if (isTSPSelected) fillColor = '#d946ef';

  if (node.isDepot) {
    return (
      <g transform={`translate(${node.x}, ${node.y})`}>
        <title>Depot - Central collection hub</title>
        <rect x="-22" y="-22" width="44" height="44" rx="10" fill="#334155" stroke="#38bdf8" strokeWidth="3" />
        <path d="M-10,-5 L0,-15 L10,-5 L10,10 L-10,10 Z" fill="#38bdf8" />
        <text y="40" textAnchor="middle" className="text-[10px] font-bold fill-white">DEPOT</text>
      </g>
    );
  }

  return (
    <g transform={`translate(${node.x}, ${node.y})`} onClick={onClick} className="cursor-pointer">
      <title>{`Bin ${node.id} — Fill ${Math.floor(node.fillLevel)}% — Rate ${node.growthRate}%`}</title>

      {predictedOverflow && node.fillLevel < 100 && (
        <motion.circle
          r="24"
          fill="none"
          stroke="#fb923c"
          strokeWidth="2"
          animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0.05, 0.5] }}
          transition={{ repeat: Infinity, duration: 2.2 }}
        />
      )}

      {node.fillLevel >= 100 && (
        <motion.circle
          r="26"
          fill="none"
          stroke="#ef4444"
          strokeWidth="3"
          animate={{ scale: [1, 1.28, 1], opacity: [0.85, 0.2, 0.85] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
        />
      )}

      <motion.circle
        r="16"
        fill="#0f172a"
        stroke={fillColor}
        strokeWidth="3"
        animate={{ fill: node.fillLevel >= 100 ? '#7f1d1d' : '#0f172a' }}
      />

      <text
        y="4"
        textAnchor="middle"
        className="text-[10px] font-bold fill-white"
        style={{ pointerEvents: 'none' }}
      >
        {Math.floor(node.fillLevel)}%
      </text>
      <text
        y="-20"
        textAnchor="middle"
        className="text-[9px] fill-gray-400"
      >
        ID: {node.id}
      </text>
    </g>
  );
};

export const BinNode = React.memo(BinNodeComponent);
