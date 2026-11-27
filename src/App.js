import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Home, Users } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { CreateBet } from './pages/CreateBet';
import { BetDetails } from './pages/BetDetails';
import { Groups } from './pages/Groups';
import { GroupCreate } from './pages/GroupCreate';
import { GroupJoin } from './pages/GroupJoin';
import { Leaderboard } from './pages/Leaderboard';
import { Profile } from './pages/Profile';
import { Login } from './pages/Auth/Login';
import { Register } from './pages/Auth/Register';
import { ForgotPassword } from './pages/Auth/ForgotPassword';
import { auth } from './supabase';
import { useEffect, useState } from 'react';
function NavigationBar() {
    const [user, setUser] = useState(null);
    const [groups, setGroups] = useState([]);
    useEffect(() => {
        if (auth.user) {
            setUser(auth.user);
        }
    }, []);
    if (!user) {
        return (_jsxs("nav", { className: "flex items-center justify-between px-6 py-4 bg-gradient-to-b from-primary to-deep", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Home, { className: "w-6 h-6 text-vibrant" }), " EL-CASINO"] }), _jsxs("div", { className: "hidden md:flex items-center gap-4", children: [_jsx("a", { href: "#groups", className: "text-muted hover:text-white transition-colors", children: "Groups" }), _jsx("a", { href: "#bet", className: "text-muted hover:text-white transition-colors", children: "Bets" }), _jsx("a", { href: "#leaderboard", className: "text-muted hover:text-white transition-colors", children: "Leaderboard" })] }), _jsx("button", { className: "hidden md:block bg-vibrant text-white px-4 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity", children: "Sign in" })] }));
    }
    return (_jsxs("nav", { className: "flex items-center justify-between px-6 py-4 bg-gradient-to-b from-primary to-deep", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx(Home, { className: "w-6 h-6 text-vibrant" }), " EL-CASINO"] }), _jsxs("div", { className: "hidden md:flex items-center gap-4", children: [_jsx("a", { href: "/", className: "text-muted hover:text-white transition-colors", children: "Home" }), _jsx("a", { href: "/groups", className: "text-muted hover:text-white transition-colors", children: "Groups" }), _jsx("a", { href: "/bet/create", className: "text-muted hover:text-white transition-colors", children: "Create Bet" }), _jsx("a", { href: "/leaderboard", className: "text-muted hover:text-white transition-colors", children: "Leaderboard" }), _jsx("a", { href: "/profile", className: "text-muted hover:text-white transition-colors", children: "Profile" })] }), _jsx("div", { className: "flex items-center gap-3", children: _jsxs("div", { className: "relative", children: [_jsxs("button", { className: "flex items-center gap-2 bg-white/20 px-4 py-2 rounded-full text-sm font-medium hover:bg-white/30 transition-colors", children: [_jsx(Users, { className: "w-5 h-5" }), " Profile"] }), _jsxs("div", { className: "absolute right-0 top-full mt-2 w-48 bg-white/5 rounded-lg p-3 shadow-lg grid grid-cols-1 gap-2", children: [_jsx("a", { href: "/profile", className: "text-muted hover:text-white transition-colors text-sm", children: "Profile" }), _jsx("button", { onClick: () => console.log('Logout'), className: "text-muted hover:text-white transition-colors text-sm", children: "Logout" })] })] }) })] }));
}
function PrivateRoute({ children }) {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    useEffect(() => {
        const checkAuth = async () => {
            const { data } = await auth.getSession();
            setIsAuthenticated(!!data.session);
        };
        checkAuth();
        const { data: { subscription } } = auth.onAuthStateChanged((session) => {
            setIsAuthenticated(!!session);
        });
        return () => subscription.unsubscribe();
    }, []);
    if (!isAuthenticated)
        return _jsx(Login, {});
    return children;
}
export default function App() {
    return (_jsx(Router, { children: _jsx(PrivateRoute, { children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(Dashboard, {}) }), _jsx(Route, { path: "/groups", element: _jsx(Groups, {}) }), _jsx(Route, { path: "/create-group", element: _jsx(GroupCreate, {}) }), _jsx(Route, { path: "/join-group", element: _jsx(GroupJoin, {}) }), _jsx(Route, { path: "/bet/create", element: _jsx(CreateBet, {}) }), _jsx(Route, { path: "/bet/:id", element: _jsx(BetDetails, {}) }), _jsx(Route, { path: "/leaderboard", element: _jsx(Leaderboard, {}) }), _jsx(Route, { path: "/profile", element: _jsx(Profile, {}) }), _jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/register", element: _jsx(Register, {}) }), _jsx(Route, { path: "/forgot-password", element: _jsx(ForgotPassword, {}) })] }) }) }));
}
