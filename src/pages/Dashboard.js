import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { ELButton } from '../components/ui/button';
import { ELCard } from '../components/ui/card';
import { NavigationBar } from '../components/layout/navigation-bar';
import { Star } from 'lucide-react';
export const Dashboard = () => {
    const [balance, setBalance] = useState(1000);
    const [groups, setGroups] = useState([]);
    const [activeBets, setActiveBets] = useState([]);
    const [recentResolved, setRecentResolved] = useState([]);
    const [friendsActivity, setFriendsActivity] = useState([]);
    const [leaderboard, setLeaderboard] = useState([]);
    // Fetch data on mount
    useEffect(() => {
        // In a real app, fetch from Supabase
        // For now, use seed data
        const mockGroups = [
            {
                id: '1',
                name: 'The Syndicate',
                code: 'SYNDICATE',
                members: 5,
                myBalance: 1240,
                description: 'Friends since college'
            },
            {
                id: '2',
                name: 'Study Group',
                code: 'STUDY',
                members: 3,
                myBalance: 890,
                description: 'Study buddies'
            }
        ];
        const mockBets = [
            {
                id: '1',
                title: 'Will Egypt win tonight?',
                type: 'YES_NO',
                outcomes: ['YES', 'NO'],
                odds: [1.8, 2.2],
                status: 'active',
                closingAt: 'Today at 11:59 PM',
                creator: 'Ahmed',
                wagers: 3
            },
            {
                id: '2',
                title: 'Over 2.5 goals in the match?',
                type: 'OVER_UNDER',
                outcomes: ['OVER 2.5', 'UNDER 2.5'],
                odds: [1.9, 1.85],
                status: 'active',
                closingAt: 'Tomorrow at 8:00 PM',
                creator: 'Sofia',
                wagers: 7
            }
        ];
        const mockLeaderboard = [
            { rank: 1, username: 'Ahmed', avatar: 'https://ui-avatars.com/api?name=Ahmed&background=8538F5&color=FFFFFF', balance: 5230, profitLoss: 2430, bets: 15, winRate: '67%', totalProfit: 2430 },
            { rank: 2, username: 'Sofia', avatar: 'https://ui-avatars.com/api?name=Sofia&background=FF7828&color=FFFFFF', balance: 4810, profitLoss: 1810, bets: 12, winRate: '58%', totalProfit: 1810 },
            { rank: 3, username: 'Carlos', avatar: 'https://ui-avatars.com/api?name=Carlos&background=32105E&color=FFFFFF', balance: 4150, profitLoss: 1150, bets: 8, winRate: '50%', totalProfit: 1150 }
        ];
        setGroups(mockGroups);
        setActiveBets(mockBets);
        setLeaderboard(mockLeaderboard);
        // Mock fetch for recent activity
        setFriendsActivity([
            { user: 'Sofia', action: 'won 150 coins on bet "Will Egypt win?"', time: '2h ago' },
            { user: 'Carlos', action: 'lost 100 coins on bet "Over 2.5 goals?"', time: '5h ago' },
            { user: 'Ahmed', action: 'created bet "Will Mohamed arrive late?"', time: '1d ago' }
        ]);
    }, []);
    return (_jsxs(Router, { children: [_jsx(NavigationBar, { user: { username: 'CurrentUser' }, setUser: () => { }, currentGroup: null, setCurrentGroup: () => { }, groups: [] }), _jsxs("div", { className: "min-h-screen bg-background", children: [_jsxs("section", { className: "relative min-h-[60vh] bg-gradient-to-b from-primary via-vibrant to-deep pt-20 pb-12", children: [_jsxs("div", { class: "max-w-7xl mx-auto px-6 text-center", children: [_jsx("h1", { className: "text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-white drop-shadow-[0_0_30px_rgba(130,38,245,0.5)] mb-4", children: "WHAT'S THE MOVE TODAY?" }), _jsx("p", { className: "text-lg md:text-xl text-white/80 max-w-xl mx-auto mb-8 leading-relaxed", children: "Your friends are making questionable predictions again." }), _jsxs("div", { className: "flex flex-col md:flex-row gap-4 justify-center", children: [_jsx(ELButton, { variant: "secondary", size: "large", onClick: () => console.log('Create new bet'), children: "Create Bet" }), _jsx("button", { className: "px-8 py-3 text-lg font-bold bg-white/10 backdrop-blur-sm border border-white/10 rounded-full text-white hover:bg-white/20 transition-all", children: "Browse Bets" })] })] }), _jsx("div", { className: "absolute bottom-0 right-0 md:right-8", children: _jsxs("div", { className: "relative animate-spin-float", children: [_jsx("div", { className: "w-64 h-64 rounded-3xl bg-gradient-to-br from-primary to-vibrant border-8 border-white/10 shadow-2xl" }), _jsxs("div", { className: "absolute inset-0 rounded-3xl overflow-hidden", children: [_jsx("div", { className: "absolute -top-4 -right-4 w-20 h-20 bg-vibrant opacity-20 rounded-full blur-xl" }), _jsx("div", { className: "absolute -bottom-4 -left-4 w-16 h-16 bg-bright opacity-20 rounded-full blur-md" })] })] }) })] }), _jsxs("main", { className: "max-w-7xl mx-auto px-6 py-12", children: [_jsxs("section", { className: "mb-12", children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-4", children: "Your Groups" }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: groups.map((group) => (_jsxs(ELCard, { className: "p-6 hover:bg-primary/5 transition-colors", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-bold text-primary", children: group.name }), _jsx("p", { className: "text-muted text-sm", children: group.description })] }), _jsxs("div", { className: "text-sm", children: [_jsx("span", { className: "text-vibrant font-medium", children: group.myBalance }), _jsx("span", { className: "text-muted", children: "coins" })] })] }), _jsxs("p", { className: "text-muted text-xs mt-2", children: [group.members, " members \u2022 Code: ", group.code] }), _jsx(ELButton, { variant: "ghost", size: "small", onClick: () => console.log('Join group'), children: "Join" })] }, group.id))) })] }), _jsxs("section", { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-6", children: "Active Bets" }), _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [activeBets.map((bet) => (_jsx(ELCard, { className: "p-6 border-b border-primary/10 last:border-0", children: _jsxs("div", { className: "flex justify-between items-start", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-bold text-primary", children: bet.title }), _jsx("p", { className: "text-muted text-sm mb-2", children: bet.description }), _jsx("div", { className: "flex gap-2", children: bet.outcomes.map((outcome, index) => (_jsx("span", { className: `px-3 py-1 text-sm rounded ${bet.status === 'active' ? 'bg-primary/10 text-primary' : 'bg-gray-600'} ${index === 0 ? 'border-b-2 border-primary' : ''}`, children: outcome }, index))) })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "text-xl font-bold text-vibrant", children: bet.closingAt }), _jsx(ELButton, { variant: "ghost", size: "small", onClick: () => console.log('View bet details'), className: "mt-2 text-vibrant text-sm", children: "View" })] })] }) }, bet.id))), activeBets.length === 0 && (_jsx("p", { className: "text-muted text-center py-12", children: "No active bets yet. Create your first bet!" }))] })] }), _jsxs("section", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6", children: [_jsxs(ELCard, { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-4", children: "Recent Activity" }), _jsx("div", { className: "space-y-4", children: friendsActivity.map((activity) => (_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0", children: _jsx(Star, { className: "w-5 h-5 text-vibrant" }) }), _jsxs("div", { className: "flex-1", children: [_jsxs("p", { className: "font-medium", children: [activity.user, " ", activity.action] }), _jsx("p", { className: "text-muted text-xs", children: activity.time })] })] }, activity.user))) })] }), _jsxs(ELCard, { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-4", children: "Group Leaderboard Preview" }), _jsx("div", { className: "space-y-3", children: leaderboard.slice(0, 3).map((player) => (_jsxs("div", { className: "flex items-center justify-between px-3 py-2 rounded", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("img", { src: player.avatar, alt: player.username, className: "w-8 h-8 rounded-full object-cover" }), _jsxs("div", { children: [_jsx("p", { className: "font-medium text-primary", children: player.username }), _jsxs("p", { className: "text-muted text-xs", children: [player.bets, " bets"] })] })] }), _jsxs("div", { className: "text-right", children: [_jsx("p", { className: "font-bold text-vibrant", children: player.balance }), _jsx("p", { className: "text-muted text-xs", children: player.profitLoss > 0 ? `+${player.profitLoss}` : player.profitLoss })] })] }, player.username))) })] })] })] })] })] }));
};
