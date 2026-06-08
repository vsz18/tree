import React from 'react';
import { Handle, Position } from 'reactflow';
import { Individual } from '../types/gedcom';
import { Heart, Baby, Users, UserPlus } from 'lucide-react';

interface IndividualNodeProps {
  data: {
    individual: Individual;
    label: string;
    onAddSpouse?: (individualId: string) => void;
    onAddChild?: (individualId: string) => void;
    onAddParents?: (individualId: string) => void;
    onAddSibling?: (individualId: string) => void;
    onRemove?: (individualId: string) => void;
    isHighlighted?: boolean;
    hasParents?: boolean;
  };
  selected?: boolean;
}

const GENDER_BORDER: Record<string, string> = {
  M: 'border-l-blue-400 dark:border-l-blue-500',
  F: 'border-l-rose-400 dark:border-l-rose-500',
  U: 'border-l-slate-300 dark:border-l-slate-600',
};

export const IndividualNode: React.FC<IndividualNodeProps> = ({ data, selected }) => {
  const { individual, isHighlighted } = data;
  const gender = individual.gender || 'U';

  const formatYear = (date?: string) => (date ? date.split('-')[0] : null);
  const birthYear = formatYear(individual.birthDate);
  const deathYear = formatYear(individual.deathDate);
  const dateStr = birthYear
    ? deathYear
      ? `${birthYear} – ${deathYear}`
      : `b. ${birthYear}`
    : null;

  const accentBorder = GENDER_BORDER[gender] ?? GENDER_BORDER['U'];

  return (
    <div
      className={[
        'relative bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 border-l-4',
        accentBorder,
        'transition-all duration-100',
        selected
          ? 'shadow-lg ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-gray-900'
          : 'shadow-sm hover:shadow-md',
        isHighlighted
          ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-gray-900 shadow-md'
          : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{ width: '168px' }}
    >
      <Handle
        id="top"
        type="target"
        position={Position.Top}
        className="!w-2 !h-2 !bg-gray-300 dark:!bg-gray-600 !border-0"
      />
      <Handle
        id="bottom"
        type="source"
        position={Position.Bottom}
        className="!w-2 !h-2 !bg-gray-300 dark:!bg-gray-600 !border-0"
      />
      <Handle
        id="left"
        type="source"
        position={Position.Left}
        className="!w-2 !h-2 !bg-gray-300 dark:!bg-gray-600 !border-0"
      />
      <Handle
        id="right"
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-gray-300 dark:!bg-gray-600 !border-0"
      />

      <div className="px-3 py-2.5">
        <div className="font-semibold text-sm text-gray-900 dark:text-gray-100 leading-snug truncate">
          {individual.firstName}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400 leading-snug truncate mt-0.5">
          {individual.lastName}
          {individual.maidenName && (
            <span className="text-gray-400 dark:text-gray-500 italic">
              {' '}
              née {individual.maidenName}
            </span>
          )}
        </div>
        {dateStr && (
          <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 tabular-nums">
            {dateStr}
          </div>
        )}
      </div>

      {selected && (
        <div className="absolute -bottom-9 left-1/2 -translate-x-1/2 flex items-center gap-0.5 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 px-1 py-1 z-20">
          {data.onAddSpouse && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                data.onAddSpouse!(individual.id);
              }}
              className="p-1.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Add Spouse"
            >
              <Heart className="w-3.5 h-3.5" />
            </button>
          )}
          {data.onAddChild && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                data.onAddChild!(individual.id);
              }}
              className="p-1.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Add Child"
            >
              <Baby className="w-3.5 h-3.5" />
            </button>
          )}
          {data.onAddSibling && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                data.onAddSibling!(individual.id);
              }}
              className="p-1.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Add Sibling"
            >
              <Users className="w-3.5 h-3.5" />
            </button>
          )}
          {data.onAddParents && !data.hasParents && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                data.onAddParents!(individual.id);
              }}
              className="p-1.5 rounded hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Add Parents"
            >
              <UserPlus className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
