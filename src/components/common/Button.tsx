import React from 'react';

type ButtonVariant = 'primary' | 'navy' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#172B4D] text-white hover:bg-[#223B66] shadow-sm border border-[#172B4D]',
  navy:
    'bg-[#172B4D] text-white hover:bg-[#1F375E] shadow-sm border border-[#A68B65]/40',
  secondary:
    'bg-[#F7F5F0] text-[#172B4D] hover:bg-[#EDE9E0] border border-[#D8D2C7]',
  outline:
    'bg-white/90 backdrop-blur-sm text-[#172B4D] hover:bg-[#F7F5F0] border border-[#D8D2C7] shadow-sm hover:border-[#52677F]',
  ghost:
    'bg-transparent text-[#52677F] hover:bg-[#F7F5F0] hover:text-[#172B4D] border border-transparent',
  danger:
    'bg-[#B83A3A] text-white hover:bg-[#9D2E2E] shadow-sm border border-transparent',
  success:
    'bg-[#2F6F5E] text-white hover:bg-[#25594B] shadow-sm border border-transparent',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: 'px-2.5 py-1 text-xs rounded-lg',
  sm: 'px-3.5 py-1.5 text-[13px] rounded-xl',
  md: 'px-4 py-2 text-sm rounded-xl',
  lg: 'px-5 py-2.5 text-sm sm:text-[15px] rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  children,
  type = 'button',
  ...rest
}) => {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#172B4D]/25 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};
