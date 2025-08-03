import React from 'react';

interface ProgressBarProps {
  progress: number; // Percentage (0-100)
  size?: 'sm' | 'md' | 'lg';
  color?: 'primary' | 'success' | 'warning' | 'danger';
  showLabel?: boolean;
  label?: string;
  animated?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  size = 'md',
  color = 'primary',
  showLabel = false,
  label,
  animated = true
}) => {
  // Ensure progress is between 0 and 100
  const normalizedProgress = Math.min(Math.max(progress, 0), 100);

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'h-1';
      case 'md':
        return 'h-2';
      case 'lg':
        return 'h-3';
      default:
        return 'h-2';
    }
  };

  const getColorClasses = () => {
    switch (color) {
      case 'primary':
        return 'bg-primary-600';
      case 'success':
        return 'bg-success-600';
      case 'warning':
        return 'bg-warning-600';
      case 'danger':
        return 'bg-danger-600';
      default:
        return 'bg-primary-600';
    }
  };

  const getBackgroundColorClasses = () => {
    switch (color) {
      case 'primary':
        return 'bg-primary-200';
      case 'success':
        return 'bg-success-200';
      case 'warning':
        return 'bg-warning-200';
      case 'danger':
        return 'bg-danger-200';
      default:
        return 'bg-primary-200';
    }
  };

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-700">
            {label || 'Progress'}
          </span>
          <span className="text-sm text-gray-500">
            {normalizedProgress.toFixed(1)}%
          </span>
        </div>
      )}
      
      <div className={`w-full ${getBackgroundColorClasses()} rounded-full ${getSizeClasses()}`}>
        <div 
          className={`${getColorClasses()} ${getSizeClasses()} rounded-full ${
            animated ? 'transition-all duration-500 ease-out' : ''
          }`}
          style={{ width: `${normalizedProgress}%` }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;