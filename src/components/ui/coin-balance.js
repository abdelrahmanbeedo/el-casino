import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { DollarSign } from 'lucide-react';
export const CoinBalance = ({ balance, className }) => {
    const formatted = balance.toLocaleString();
    return (_jsxs("div", { className: `flex items-center gap-3 ${className}`, children: [_jsx(DollarSign, { className: "w-6 h-6 text-vibrant" }), _jsx("span", { className: "text-xl font-bold text-primary", children: formatted }), _jsx("span", { className: "w-4 h-4 text-muted ml-1" }), _jsx("span", { className: "text-sm text-muted ml-1", children: "coins" })] }));
};
