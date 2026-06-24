import React from 'react';
import { BloodGroup } from '../types';

interface BloodGroupBadgeProps {
  group: BloodGroup;
  className?: string;
}

export const BloodGroupBadge: React.FC<BloodGroupBadgeProps> = ({ group, className = '' }) => {
  const styles: Record<BloodGroup, string> = {
    'A+': 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
    'A-': 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    'B+': 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100',
    'B-': 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    'O+': 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    'O-': 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100',
    'AB+': 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100',
    'AB-': 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
  };

  const activeStyle = styles[group] || 'bg-gray-50 text-gray-700 border-gray-200';

  return (
    <span
      id={`blood-badge-${group}`}
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors ${activeStyle} ${className}`}
    >
      {group}
    </span>
  );
};
export default BloodGroupBadge;
