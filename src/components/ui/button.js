import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
const buttonStyles = {
    primary: 'bg-gradient-to-r from-primary to-vibrant text-white hover:shadow-lg hover:shadow-primary/25',
    secondary: 'bg-gradient-to-r from-vibrant to-bright text-primary hover:shadow-lg hover:shadow-vibrant/25',
    danger: 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:shadow-lg hover:shadow-red/25',
    ghost: 'bg-transparent text-primary hover:bg-primary/10 hover:text-primary'
};
const sizeStyles = {
    small: 'px-3 py-1.5 text-sm rounded border border-primary/20 hover:bg-primary/5 transition-all',
    medium: 'px-6 py-2.5 text-base rounded border-2 border-primary/20 hover:bg-primary/5 transition-all',
    large: 'px-8 py-3 text-lg rounded border-2 border-primary/20 hover:bg-primary/5 transition-all'
};
export const ELButton = ({ variant = 'primary', size = 'medium', disabled = false, loading = false, fullWidth = false, className = '', onClick, children }) => {
    const variantStyles = {
        primary: 'bg-gradient-to-r from-primary to-vibrant text-white hover:shadow-lg hover:shadow-primary/25',
        secondary: 'bg-gradient-to-r from-vibrant to-bright text-primary hover:shadow-lg hover:shadow-vibrant/25',
        danger: 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:shadow-lg hover:shadow-red/25',
        ghost: 'bg-transparent text-primary hover:bg-primary/10 hover:text-primary'
    };
    const sizeStyles = {
        small: 'px-3 py-1.5 text-sm rounded border border-primary/20 hover:bg-primary/5 transition-all',
        medium: 'px-6 py-2.5 text-base rounded border-2 border-primary/20 hover:bg-primary/5 transition-all',
        large: 'px-8 py-3 text-lg rounded border-2 border-primary/20 hover:bg-primary/5 transition-all'
    };
    const classes = `cursor-pointer select-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;
    return (_jsx("button", { disabled: disabled || loading, className: `${classes} ${fullWidth ? 'w-full' : ''}`, onClick: onClick && !disabled && !loading ? onClick : undefined, children: loading ? (_jsxs("svg", { className: "w-4 h-4 animate-spin", viewBox: "0 0 24 24", stroke: "currentColor", strokeWidth: "2", fill: "none", children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("path", { d: "M8 12l4-4L4 8l4 4" })] })) : (children) }));
};
