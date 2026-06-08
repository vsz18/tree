import React from 'react';
import { Handle, Position } from 'reactflow';
import { Family } from '../types/gedcom';

interface FamilyNodeProps {
  data: {
    family: Family;
    label: string;
  };
}

export const FamilyNode: React.FC<FamilyNodeProps> = ({ data }) => {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: '32px', height: '32px' }}
    >
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!w-1.5 !h-1.5 !bg-indigo-400 dark:!bg-indigo-500 !border-0"
      />
      <Handle
        id="left"
        type="target"
        position={Position.Left}
        className="!w-1.5 !h-1.5 !bg-indigo-400 dark:!bg-indigo-500 !border-0"
      />
      <Handle
        id="right"
        type="target"
        position={Position.Right}
        className="!w-1.5 !h-1.5 !bg-indigo-400 dark:!bg-indigo-500 !border-0"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!w-1.5 !h-1.5 !bg-indigo-400 dark:!bg-indigo-500 !border-0"
      />

      <div className="w-2.5 h-2.5 rounded-full bg-indigo-400 dark:bg-indigo-500 ring-2 ring-white dark:ring-gray-900" />

      {data.family.marriageDate && (
        <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-xs text-gray-400 dark:text-gray-500 whitespace-nowrap tabular-nums">
          {data.family.marriageDate.split('-')[0]}
        </div>
      )}
    </div>
  );
};
