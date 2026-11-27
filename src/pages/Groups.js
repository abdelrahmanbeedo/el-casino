import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { ELButton } from '../components/ui/button';
import { ELCard } from '../components/ui/card';
import { Users } from 'lucide-react';
export const Groups = () => {
    const [userGroups, setUserGroups] = useState([]);
    const [createCode, setCreateCode] = useState('');
    useEffect(() => {
        // Fetch user groups from Supabase
        const mockGroups = [
            {
                id: '1',
                name: 'The Syndicate',
                code: 'SYNDICATE',
                members: 5,
                description: 'Friends since college',
                role: 'owner'
            },
            {
                id: '2',
                name: 'Study Group',
                code: 'STUDY',
                members: 3,
                description: 'Study buddies',
                role: 'member'
            }
        ];
        setUserGroups(mockGroups);
    }, []);
    const handleCreateGroup = () => {
        // Create group logic
        console.log('Creating group with code:', createCode);
        setCreateCode('');
    };
    const handleJoinGroup = (code) => {
        // Join group logic
        console.log('Joining group with code:', code);
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs(ELCard, { className: "p-6 mb-8", children: [_jsx("h2", { className: "text-3xl font-bold text-primary mb-4", children: "Your Groups" }), _jsx("p", { className: "text-muted", children: "Create or join private groups with friends" }), _jsx(ELButton, { variant: "secondary", size: "large", onClick: () => console.log('Create new group'), children: "Create a Group" })] }), _jsxs(ELCard, { className: "p-6 mb-8", children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-4", children: "Create a Group" }), _jsx("p", { className: "text-muted mb-4", children: "Invite friends to compete together" }), _jsx("div", { className: "flex gap-3 mb-4", children: _jsx("input", { type: "text", value: createCode, on: (e) => setCreateCode(e.target.value), placeholder: "Group name", className: "flex-1 bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true }) }), _jsx(ELButton, { variant: "primary", size: "large", onClick: handleCreateGroup, children: "Create Group" })] }), _jsxs(ELCard, { children: [_jsx("h2", { className: "text-2xl font-bold text-primary mb-4", children: "My Groups" }), _jsx("p", { className: "text-muted mb-4", children: "Groups you've joined" }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: [userGroups.map((group) => (_jsx(ELCard, { className: "p-6 border-b border-primary/10 last:border-0 hover:bg-primary/5 transition-colors", children: _jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0", children: _jsx(Users, { className: "w-5 h-5 text-primary" }) }), _jsxs("div", { children: [_jsx("h3", { className: "font-bold text-primary", children: group.name }), _jsx("p", { className: "text-muted text-sm", children: group.description })] })] }), _jsxs("div", { className: "text-right", children: [_jsxs("p", { className: "text-vibrant font-medium", children: [group.members, " members"] }), _jsxs("p", { className: "text-muted text-xs", children: ["Code: ", group.code] })] })] }) }, group.id))), userGroups.length === 0 && (_jsx("p", { className: "text-center text-muted py-8", children: "No groups yet. Create one above!" }))] })] })] }) }));
};
