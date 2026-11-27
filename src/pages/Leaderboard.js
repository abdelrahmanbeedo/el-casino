import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { ELCard } from '../components/ui/card';
import { Star } from 'lucide-react';
export const Leaderboard = () => {
    const [players, setPlayers] = useState([]);
    const [myRank, setMyRank] = useState(null);
    useEffect(() => {
        const mockPlayers = [
            { rank: 1, username: 'Ahmed', avatar: 'https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF', balance: 5230, profitLoss: 2430, bets: 15, winRate: '67%', totalProfit: 2430 },
            { rank: 2, username: 'Sofia', avatar: 'https://ui-avatars.com/api?name=Sofia&background=FF7828&color=FFFFFF', balance: 4810, profitLoss: 1810, bets: 12, winRate: '58%', totalProfit: 1810 },
            { rank: 3, username: 'Carlos', avatar: 'https://ui-avatars.com/api?name=Carlos&background=32105E&color=FFFFFF', balance: 4150, profitLoss: 1150, bets: 8, winRate: '50%', totalProfit: 1150 },
            { rank: 4, username: 'Mariana', avatar: 'https://ui-avatars.com/api?name=Mariana&background=B8A6D9&color=FFFFFF', balance: 3820, profitLoss: 520, bets: 6, winRate: '42%', totalProfit: 520 },
            { rank: 5, username: 'Marcus', avatar: 'https://ui-avatars.com/api?name=Marcus&background=FF7828&color=FFFFFF', balance: 3510, profitLoss: 210, bets: 4, winRate: '35%', totalProfit: 210 }
        ];
        setPlayers(mockPlayers);
        // Check user's rank
        setMyRank(3);
    }, []);
    const podiumClasses = {
        1: 'bg-gradient-to-r from-primary to-vibrant text-white',
        2: 'bg-gradient-to-r from-vibrant to-bright text-primary',
        3: 'bg-gradient-to-r from-bright to-deep text-primary'
    };
    const rankClasses = {
        1: 'text-vibrant',
        2: 'text-vibrant',
        3: 'text-deep',
        default: 'text-primary'
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs(ELCard, { className: "p-6 mb-8", children: [_jsx("h2", { className: "text-3xl font-bold text-primary mb-4", children: "Leaderboard" }), _jsx("p", { className: "text-muted", children: "Top players competing for the crown" })] }), _jsx(ELCard, { children: _jsxs("div", { className: "p-6", children: [_jsx("div", { className: "grid grid-cols-3 gap-4 mb-6", children: players.slice(0, 3).map((player) => (_jsxs("div", { className: `rounded-3xl px-6 py-8 text-center ${podiumClasses[player.rank]} ${rankClasses[player.rank]} font-bold`, children: [player.rank <= 3 ? (_jsx(Star, { className: "w-12 h-12 text-yellow-400 mx-auto mb-4" })) : null, _jsx("p", { className: "text-4xl font-bold", children: player.balance }), _jsx("p", { className: "text-muted mt-2", children: player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss })] }, player.username))) }), _jsx("h3", { className: "text-xl font-medium text-primary mb-4", children: "All Players" }), _jsx("div", { className: "overflow-x-auto", children: _jsxs("table", { className: "w-full min-w-max", children: [_jsx("thead", { children: _jsxs("tr", { className: "border-b border-primary/10", children: [_jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Rank" }), _jsx("th", { className: "text-left text-sm font-medium text-muted p-4", children: "Player" }), _jsx("th", { className: "text-right text-sm font-medium text-muted p-4", children: "Balance" }), _jsx("th", { className: "text-right text-sm font-medium text-muted p-4", children: "Profit/Loss" }), _jsx("th", { className: "text-right text-sm font-medium text-muted p-4", children: "Bets" }), _jsx("th", { className: "text-right text-sm font-medium text-muted p-4", children: "Win Rate" })] }) }), _jsx("tbody", { children: players.map((player) => (_jsxs("tr", { className: "hover:bg-primary/5 transition-colors", children: [_jsx("td", { className: "p-4 font-bold text-vibrant", children: player.rank }), _jsxs("td", { className: "p-4 flex items-center gap-3", children: [_jsx("img", { src: player.avatar, alt: player.username, className: "w-8 h-8 rounded-full object-cover" }), _jsx("span", { className: "font-medium text-primary", children: player.username })] }), _jsx("td", { className: "p-4 text-right font-bold text-primary", children: player.balance }), _jsx("td", { className: "p-4 text-right {\n                        player.profitLoss > 0 ? 'text-vibrant' : 'text-red-400'\n                      }", children: player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss }), _jsx("td", { className: "p-4 text-right", children: player.bets }), _jsx("td", { className: "p-4 text-right", children: _jsx("span", { className: "px-2 py-1 rounded text-xs {\n                          player.winRate.includes('%') ? 'text-primary' : 'text-muted'\n                        }", children: player.winRate }) })] }, player.username))) })] }) })] }) })] }) }));
};
