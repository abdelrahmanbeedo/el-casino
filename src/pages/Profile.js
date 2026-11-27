import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { ELButton } from '../components/ui/button';
import { ELCard } from '../components/ui/card';
import { Star } from 'lucide-react';
export const Profile = () => {
    const [profile, setProfile] = useState(null);
    useEffect(() => {
        const mockProfile = {
            username: 'Ahmed',
            joinDate: 'Nov 2026',
            balance: 1240,
            totalBets: 23,
            wins: 15,
            losses: 8,
            winRate: 65,
            biggestWin: 540,
            recentActivity: [
                { id: '1', type: 'win', amount: 180, description: 'Won on "Will Egypt win?"', createdAt: '2h ago' },
                { id: '2', type: 'wager', amount: 100, description: 'Wager on "Over 2.5 goals?"', createdAt: '5h ago' },
                { id: '3', type: 'win', amount: 360, description: 'Won on "Who scores first?"', createdAt: '1d ago' },
                { id: '4', type: 'refund', amount: 100, description: 'Bet cancelled - refunded', createdAt: '3d ago' },
                { id: '5', type: 'wager', amount: 50, description: 'Wager on "Will Mohamed arrive late?"', createdAt: '1d ago' }
            ]
        };
        setProfile(mockProfile);
    }, []);
    if (!profile)
        return _jsx("div", { children: "Loading profile..." });
    const formatWinRate = () => `${profile.winRate}%`;
    const formatBiggestWin = () => `${profile.biggestWin} coins`;
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs(ELCard, { className: "p-6 mb-8", children: [_jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-6 mb-6", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: 'https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF', alt: profile.username, className: "w-32 h-32 rounded-3xl object-cover border-4 border-primary" }), _jsxs("div", { children: [_jsx("h1", { className: "text-3xl font-bold text-primary", children: profile.username }), _jsxs("p", { className: "text-muted text-sm", children: ["Member since ", profile.joinDate] })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Star, { className: "w-5 h-5 text-vibrant" }), _jsx("span", { className: "text-2xl font-bold text-primary", children: profile.balance }), _jsx("span", { className: "text-sm text-muted", children: "coins" })] })] }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 mb-6", children: [_jsxs("div", { className: "p-4 rounded-lg bg-primary/5 border-primary/10", children: [_jsx("p", { className: "text-muted text-xs", children: "Total Bets" }), _jsx("p", { className: "text-2xl font-bold text-primary", children: profile.totalBets })] }), _jsxs("div", { className: "p-4 rounded-lg bg-primary/5 border-primary/10", children: [_jsx("p", { className: "text-muted text-xs", children: "Wins" }), _jsx("p", { className: "text-2xl font-bold text-vibrant", children: profile.wins })] }), _jsxs("div", { className: "p-4 rounded-lg bg-primary/5 border-primary/10", children: [_jsx("p", { className: "text-muted text-xs", children: "Losses" }), _jsx("p", { className: "text-2xl font-bold text-red-400", children: profile.losses })] }), _jsxs("div", { className: "p-4 rounded-lg bg-primary/5 border-primary/10", children: [_jsx("p", { className: "text-muted text-xs", children: "Win Rate" }), _jsx("p", { className: "text-2xl font-bold text-vibrant", children: formatWinRate() })] })] })] }), _jsxs(ELCard, { className: "p-6 mb-8", children: [_jsx("h3", { className: "text-xl font-bold text-primary mb-3", children: "Biggest Win" }), _jsx("p", { className: "text-3xl font-bold text-vibrant", children: formatBiggestWin() }), _jsx("p", { className: "text-muted mb-4", children: "Your largest single payout" }), _jsx(ELButton, { variant: "ghost", size: "small", onClick: () => console.log('View history'), children: "View All" })] }), _jsxs(ELCard, { children: [_jsx("h3", { className: "text-xl font-bold text-primary mb-4", children: "Transaction History" }), _jsx("p", { className: "text-muted text-sm mb-4", children: "All currency movements" }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-max", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-primary/10", children: [_jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Type" }), _jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Amount" }), _jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Description" }), _jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Date" })] }) }), _jsx("tbody", { children: profile.recentActivity.map((tx) => (_jsxs("tr", { className: "hover:bg-primary/5 transition-colors", children: [_jsx("td", { className: "p-4 {\n                      tx.type === 'initial' ? 'text-primary' :\n                      tx.type === 'win' ? 'text-vibrant' :\n                      tx.type === 'wager' ? 'text-primary' : 'text-muted'\n                    } font-medium", children: tx.type === 'initial' ? 'Initial' : tx.type === 'win' ? 'Win' : tx.type === 'wager' ? 'Wager' : 'Refund' }), _jsxs("td", { className: "p-4 text-right font-bold {\n                      tx.type === 'win' ? 'text-vibrant' :\n                      tx.type === 'wager' ? 'text-primary' : 'text-muted'\n                    }", children: [tx.type === 'initial' ? '+' : tx.amount, " coins"] }), _jsx("td", { className: "p-4", children: tx.description }), _jsx("td", { className: "p-4 text-right text-sm text-muted", children: tx.createdAt })] }, tx.id))) })] }) })] })] }) }));
};
