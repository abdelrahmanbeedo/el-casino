import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { useSession } from '@supabase/supabase-js';
import { Link } from 'react-router-dom';
import { auth } from '../supabase';
function NavigationBar() {
    const { data: { session }, status } = useSession();
    const [user, setUser] = useState(null);
    const [groups, setGroups] = useState([]);
    const [currentGroup, setCurrentGroup] = useState(null);
    useEffect(() => {
        if (status === 'authenticated') {
            setUser(session?.user ?? null);
        }
        if (user) {
            setGroups([{ id: '1', name: 'The Syndicate', code: 'SYNDICATE', members: 5 }]);
            if (groups.length > 0)
                setCurrentGroup(groups[0].id);
        }
    }, [status, user, session]);
    const handleLogout = async () => {
        await auth.signOut();
    };
    if (!user && status !== 'authenticated') {
        return (_jsx("nav", { className: "fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-primary via-vibrant to-deep shadow-2xl", children: _jsxs("div", { className: "max-w-7xl mx-auto px-6 py-4 flex items-center justify-between", children: [_jsxs(Link, { to: "/", className: "flex items-center gap-2 text-xl font-bold tracking-wider", children: [_jsxs("svg", { width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.5", children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("path", { d: "M8 14s1.5 2 4 2 4-2 4-2" }), _jsx("line", { x1: "9", y1: "9", x2: "9.01", y2: "9" }), _jsx("line", { x1: "15", y1: "9", x2: "15.01", y2: "9" }), _jsx("line", { x1: "9", y1: "15", x2: "9.01", y2: "15" }), _jsx("line", { x1: "15", y1: "15", x2: "15.01", y2: "15" })] }), "EL-CASINO"] }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("a", { href: "/login", className: "bg-vibrant text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity", children: "Sign In" }), _jsx("a", { href: "/register", className: "bg-transparent text-white px-4 py-2 rounded-full text-sm font-medium border border-primary/20 hover:bg-primary/5 transition-colors", children: "Sign Up" })] })] }) }));
    }
    return (_jsx("nav", { className: "fixed top-0 left-0 right-0 z-50 bg-gradient-to-b from-primary via-vibrant to-deep shadow-2xl", children: _jsxs("div", { className: "max-w-7xl mx-auto px-6 py-4 flex items-center justify-between", children: [_jsx("button", { className: "md:hidden p-2 rounded-lg hover:bg-primary/20 transition-colors", children: _jsxs("svg", { width: "24", height: "24", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2", children: [_jsx("line", { x1: "3", y1: "6", x2: "21", y2: "6" }), _jsx("line", { x1: "3", y1: "12", x2: "21", y2: "12" }), _jsx("line", { x1: "3", y1: "18", x2: "21", y2: "18" })] }) }), _jsxs(Link, { to: "/", className: "flex items-center gap-2 text-xl font-bold tracking-wider", children: [_jsxs("svg", { width: "32", height: "32", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "1.5", children: [_jsx("circle", { cx: "12", cy: "12", r: "10" }), _jsx("path", { d: "M8 14s1.5 2 4 2 4-2 4-2" }), _jsx("line", { x1: "9", y1: "9", x2: "9.01", y2: "9" }), _jsx("line", { x1: "15", y1: "9", x2: "15.01", y2: "9" }), _jsx("line", { x1: "9", y1: "15", x2: "9.01", y2: "9" }), _jsx("line", { x1: "15", y1: "15", x2: "15.01", y2: "15" })] }), "EL-CASINO"] }), _jsxs("div", { className: "hidden md:flex items-center gap-8", children: [_jsx(Link, { to: "/", className: "text-muted hover:text-white transition-colors font-medium", children: "Home" }), _jsx(Link, { to: "/groups", className: "text-muted hover:text-white transition-colors font-medium", children: "Groups" }), _jsx(Link, { to: "/bet/create", className: "text-muted hover:text-white transition-colors font-medium", children: "Create Bet" }), _jsx(Link, { to: "/leaderboard", className: "text-muted hover:text-white transition-colors font-medium", children: "Leaderboard" }), _jsx(Link, { to: "/profile", className: "text-muted hover:text-white transition-colors font-medium", children: "Profile" })] }), _jsx("div", { className: "flex items-center gap-3", children: user ? (_jsxs("div", { className: "relative", children: [_jsxs("button", { className: "flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors", children: [_jsx("img", { className: "w-8 h-8 rounded-full object-cover", src: `https://ui-avatars.com/api?name=${user.username}+${Math.random().toString(36).slice(2, 7)}&background=130D20&color=FFD93D`, alt: user.username }), _jsx("span", { className: "hidden md:inline", children: user.username })] }), _jsxs("div", { className: "absolute right-0 top-full mt-2 w-48 bg-white/5 rounded-lg p-3 shadow-lg grid grid-cols-1 gap-2", children: [_jsx("a", { href: "/profile", className: "text-muted hover:text-white transition-colors text-sm", children: "Profile" }), _jsx("button", { onClick: handleLogout, className: "text-muted hover:text-white transition-colors text-sm", children: "Logout" })] })] })) : null })] }) }));
}
export default NavigationBar;
