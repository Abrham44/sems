import React from 'react';
import { twMerge } from 'tailwind-merge';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({ children, className, noPadding = false }) => {
  return (
    <div className={twMerge(
      "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700/50 rounded-xl shadow-sm hover:shadow-md transition-shadow duration-300 overflow-hidden",
      noPadding ? "" : "p-6",
      className
    )}>
      {children}
    </div>
  );
};

export default Card;