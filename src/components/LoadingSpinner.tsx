import React from 'react';

interface LoadingSpinnerProps {
  fullPage?: boolean;
  message?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ fullPage = false, message = 'Loading records...' }) => {
  const content = (
    <div id="loading-spinner-container" className="flex flex-col items-center justify-center space-y-4 p-8">
      {/* Dynamic spinner ring with a blood drop pulse center */}
      <div className="relative flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-200 border-t-red-600 rounded-full animate-spin"></div>
        <div className="absolute w-4 h-4 bg-red-500 rounded-full animate-ping"></div>
      </div>
      {message && (
        <p className="text-sm font-medium text-gray-500 font-mono animate-pulse">{message}</p>
      )}
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-[70vh] w-full flex items-center justify-center">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
