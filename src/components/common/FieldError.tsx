import React from 'react';

interface FieldErrorProps {
  message?: string;
}

export const FieldError: React.FC<FieldErrorProps> = ({ message }) => {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-xs font-medium text-[#D64545]">
      {message}
    </p>
  );
};

export function inputBorderClass(hasError?: string | boolean): string {
  return hasError
    ? 'border-[#B83A3A] focus:border-[#B83A3A] focus:ring-2 focus:ring-[#B83A3A]/20'
    : 'border-[#D8D2C7] focus:border-[#172B4D] focus:ring-2 focus:ring-[#172B4D]/15';
}
