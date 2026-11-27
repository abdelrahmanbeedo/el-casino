import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { ELButton } from '../components/ui/button';
import { ELCard } from '../components/ui/card';
import { Users } from 'lucide-react';
export const BetDetails = () => {
    const { id } = useParams();
    const location = useLocation();
    // Mock bet data - in real app, this would fetch from Supabase by id
    useEffect(() => {
        if (!id)
            return;
        // In production, fetch bet by ID from Supabase
        console.log('Fetching bet details for ID:', id);
    }, [id]);
    const bet = {
        id: id || '1',
        title: 'Will Egypt win tonight?',
        description: 'Ahmed vs Sofia on the big match',
        type: 'YES_NO',
        outcomes: [
            { label: 'YES', odd: 1.8, wagers: 120, selected: null },
            { label: 'NO', odd: 2.2, wagers: 80, selected: null }
        ],
        status: 'active',
        creator: 'Ahmed',
        createdAt: '2026-11-20',
        closingAt: 'Today at 11:59 PM',
        resolutionDeadline: 'Tomorrow at 6:00 PM',
        wagers: []
    };
    // ... rest of component remains the same as before
    // ... (keeping the existing implementation for now)
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsx(ELButton, { variant: "ghost", size: "small", onClick: () => console.log('Go back'), className: "mb-6", children: "\u2190 Back to Bets" }), bet ? (_jsxs(ELCard, { children: [_jsxs("div", { className: "p-6 border-b border-primary/10", children: [_jsxs("div", { className: "flex items-center gap-3 mb-4", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0", children: _jsx(Users, { className: "w-5 h-5 text-primary" }) }), _jsxs("div", { className: "flex-1", children: [_jsx("h1", { className: "font-bold text-2xl text-primary", children: bet.title }), _jsx("p", { className: "text-muted text-sm", children: bet.description })] }), _jsxs("div", { className: "text-right", children: [_jsxs("p", { className: "text-sm text-muted", children: ["Created by ", bet.creator] }), _jsx("p", { className: "text-xs", children: bet.closingAt })] })] }), _jsx("div", { className: "flex gap-4" })] }), _jsx("div", { className: "p-4 mb-6 rounded-xl bg-primary/5 border-primary/10", children: _jsx("span", { className: "text-sm font-medium text-primary", children: "active" }) }), bet.status === 'active' && (_jsxs(ELCard, { className: "p-6", children: [_jsx("h3", { className: "text-xl font-bold text-primary mb-4", children: "Place Your Wager" }), _jsxs("div", { className: "mb-4", children: [_jsx("p", { className: "text-sm text-muted mb-2", children: "Select outcome" }), bet.outcomes.map((outcome, index) => (_jsxs("div", { className: `px-4 py-2 rounded-lg cursor-pointer transition-all ${false ? 'bg-primary/20 border-primary' : 'hover:bg-primary/10 transition-colors'} ${false ? 'text-primary' : ''}`, onClick: () => console.log('Select outcome'), children: [_jsx("span", { className: "font-medium", children: outcome.label }), _jsxs("span", { className: "ml-2 text-vibrant font-bold", children: [outcome.odd, "x"] })] }, index)))] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Wager Amount" }), _jsx("input", { type: "number", step: "1", min: "1", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true }), _jsx("p", { className: "text-muted text-xs mt-1", children: "Your balance: 1,000 coins" })] }), _jsxs("div", { className: "mt-4 p-4 bg-primary/5 border-primary/10 rounded-lg", children: [_jsx("p", { className: "text-sm text-muted mb-2", children: "Potential Payout" }), _jsx("p", { className: "text-2xl font-bold text-vibrant", children: "180" }), _jsx("p", { className: "text-muted text-xs", children: "\u2022 100 coins \u00D7 1.8x" })] }), _jsx(ELButton, { variant: "primary", size: "large", fullWidth: true, onClick: () => console.log('Place wager'), children: "Place Wager" })] })), bet.creator === 'Ahmed' && bet.status === 'active' && (_jsxs(ELCard, { className: "p-6 mt-8", children: [_jsx("h3", { className: "text-xl font-bold text-primary mb-4", children: "Resolve Bet" }), _jsx("p", { className: "text-muted mb-4", children: "Select the winning outcome." }), _jsx("div", { className: "space-y-3", children: bet.outcomes.map((outcome, index) => (_jsxs("div", { className: "p-3 rounded-lg cursor-pointer transition-all bg-primary/5 border-primary/10", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "font-medium text-primary", children: outcome.label }), _jsxs("span", { className: "text-sm text-muted", children: [outcome.wagers, " wagers"] })] }), _jsx("button", { onClick: () => console.log('Mark as winner'), className: "text-vibrant text-sm hover:underline", children: "Mark as Winner" })] }, index))) }), _jsx(ELButton, { variant: "danger", size: "large", fullWidth: true, onClick: () => console.log('Cancel bet'), children: "Cancel Bet & Refund" })] })), false && (_jsx("div", { className: "fixed inset-0 bg-black/50 backdrop-blur-zxl z-50 flex items-center justify-center", children: _jsxs("div", { className: "bg-white/20 rounded-3xl p-8 text-center max-w-md", children: [_jsx("h3", { className: "text-4xl font-bold text-vibrant mb-2", children: "WINNER!" }), _jsx("p", { className: "text-muted mb-6", children: "Congratulations to the winners!" }), _jsx(ELButton, { variant: "primary", size: "large", onClick: () => console.log('Continue'), children: "Continue" })] }) }))] })) : (_jsx("div", { children: "Bet not found" }))] }) }));
};
