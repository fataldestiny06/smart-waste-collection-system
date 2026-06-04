import React from 'react';
import type { Node, Edge } from '../types';

interface RoadEdgeProps {
  edge: Edge;
  sourceNode: Node;
  targetNode: Node;
  isRelaxing?: boolean;
  isTSPRoute?: boolean;
  isPath?: boolean;
}

const RoadEdgeComponent: React.FC<RoadEdgeProps> = ({
  edge,
  sourceNode,
  targetNode,
  isRelaxing,
  isTSPRoute,
  isPath
}) => {
  const midX = (sourceNode.x + targetNode.x) / 2;
  const midY = (sourceNode.y + targetNode.y) / 2;

  let strokeColor = '#334155';
  let strokeWidth = 2;
  let opacity = 0.35;

  if (isRelaxing) {
    strokeColor = '#fb923c';
    strokeWidth = 3.5;
    opacity = 1;
  } else if (isTSPRoute) {
    strokeColor = '#d946ef';
    strokeWidth = 4;
    opacity = 1;
  } else if (isPath) {
    strokeColor = '#38bdf8';
    strokeWidth = 3.5;
    opacity = 1;
  }

  return (
    <g>
      <title>{`Road ${sourceNode.id} → ${targetNode.id} | ${edge.distance}`}</title>
      <line
        x1={sourceNode.x}
        y1={sourceNode.y}
        x2={targetNode.x}
        y2={targetNode.y}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        opacity={opacity}
        strokeLinecap="round"
        className="transition-all duration-300"
      />
      <rect
        x={midX - 11}
        y={midY - 10}
        width="22"
        height="18"
        rx="5"
        fill="#0f172a"
        stroke="#1e293b"
        opacity={0.75}
      />
      <text
        x={midX}
        y={midY + 4}
        textAnchor="middle"
        className="text-[9px] font-mono fill-gray-400"
      >
        {edge.distance}
      </text>
    </g>
  );
};

export const RoadEdge = React.memo(RoadEdgeComponent);
