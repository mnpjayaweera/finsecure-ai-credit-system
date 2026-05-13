interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export function Logo({ size = 'md', showText = true, className = '' }: LogoProps) {
  const sizes = {
    sm: { icon: 'w-8 h-8', text: 'text-lg' },
    md: { icon: 'w-10 h-10', text: 'text-xl' },
    lg: { icon: 'w-12 h-12', text: 'text-2xl' }
  };

  const sizeClasses = sizes[size];

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Custom FinSecure Logo */}
      <div className={`${sizeClasses.icon} rounded-xl bg-gradient-to-br from-primary to-accent p-2 relative overflow-hidden group`}>
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
        
        {/* Logo SVG - Shield with checkmark representing security and approval */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full relative z-10"
        >
          {/* Shield outline */}
          <path
            d="M12 2L4 6V11C4 16.5 7.5 21.5 12 22.5C16.5 21.5 20 16.5 20 11V6L12 2Z"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="white"
            fillOpacity="0.2"
          />
          {/* Checkmark */}
          <path
            d="M9 12L11 14L15 10"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      
      {showText && (
        <span className={`font-bold ${sizeClasses.text} bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent whitespace-nowrap`}>
          FinSecure
        </span>
      )}
    </div>
  );
}
