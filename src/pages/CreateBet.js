import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { ELButton } from '../components/ui/button';
import { ELCard } from '../components/ui/card';
import { XCircle } from 'lucide-react';
export const CreateBet = () => {
    const [betType, setBetType] = useState('YES_NO');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [outcomes, setOutcomes] = useState([
        { label: 'YES', odd: 1.8 },
        { label: 'NO', odd: 2.2 }
    ]);
    const [minWager, setMinWager] = useState('1');
    const [maxWager, setMaxWager] = useState('1000');
    const [closingDate, setClosingDate] = useState(new Date());
    const [resolutionDate, setResolutionDate] = useState(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)); // 7 days later
    const addOutcome = () => {
        setOutcomes([...outcomes, { label: '', odd: 1.5 }]);
    };
    const removeOutcome = (index) => {
        if (outcomes.length > 2) {
            setOutcomes(outcomes.filter((_, i) => i !== index));
        }
    };
    const handleCreate = () => {
        if (!title || outcomes.length < 2)
            return;
        console.log('Creating bet:', { title, type: betType, outcomes, minWager, maxWager, closingDate: closingDate.toISOString(), resolutionDate: resolutionDate.toISOString() });
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsxs("div", { className: "max-w-7xl mx-auto", children: [_jsxs(ELCard, { className: "p-6 mb-8", children: [_jsx("h2", { className: "text-3xl font-bold text-primary mb-4", children: "Create a Bet" }), _jsx("p", { className: "text-muted", children: "Challenge your friends" })] }), _jsxs(ELCard, { className: "p-6", children: [_jsx("h3", { className: "text-xl font-bold text-primary mb-6", children: "Bet Details" }), _jsxs("div", { className: "grid grid-cols-3 gap-3 mb-6", children: [_jsx("button", { onClick: () => setBetType('YES_NO'), className: `
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'YES_NO' ? 'bg-primary text-primary' : ''}
              `, children: "YES / NO" }), _jsx("button", { onClick: () => setBetType('OVER_UNDER'), className: `
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'OVER_UNDER' ? 'bg-primary text-primary' : ''}
              `, children: "OVER / UNDER" }), _jsx("button", { onClick: () => setBetType('MULTIPLE_CHOICE'), className: `
                px-4 py-2 rounded border-2 border-primary/20 text-sm font-medium transition-all
                ${betType === 'MULTIPLE_CHOICE' ? 'bg-primary text-primary' : ''}
              `, children: "Multiple Choice" })] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Bet Title" }), _jsx("input", { type: "text", value: title, on: (e) => setTitle(e.target.value), placeholder: "e.g. Will Egypt win tonight?", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Description" }), _jsx("textarea", { rows: 3, value: description, on: (e) => setDescription(e.target.value), placeholder: "Add more context about the bet", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary resize-none transition-colors" })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Outcomes" }), _jsx("p", { className: "text-muted text-xs mb-2", children: "Add outcomes with odds for each option" }), _jsx("div", { className: "space-y-3", children: outcomes.map((outcome, index) => (_jsxs("div", { className: "flex items-center gap-3 rounded-lg bg-primary/10 p-3", children: [_jsx("input", { type: "text", value: outcome.label, on: (e) => {
                                                    const newOutcomes = [...outcomes];
                                                    newOutcomes[index].label = e.target.value;
                                                    setOutcomes(newOutcomes);
                                                }, placeholder: "Outcome label", className: "flex-1 bg-white/20 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" }), _jsx("input", { type: "number", value: outcome.odd, step: "0.1", on: (e) => {
                                                    const newOutcomes = [...outcomes];
                                                    newOutcomes[index].odd = parseFloat(e.target.value);
                                                    setOutcomes(newOutcomes);
                                                }, min: "1", min: "1", className: "w-24 bg-white/20 rounded px-3 py-2 text-sm focus:outline-none focus:border-primary" }), _jsx("button", { onClick: () => removeOutcome(index), className: "text-red-400 hover:text-red-300 text-sm", children: _jsx(XCircle, { className: "w-4 h-4" }) })] }, index))) }), _jsx(ELButton, { variant: "secondary", size: "small", onClick: addOutcome, className: "mt-3", children: "Add Outcome" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Minimum Wager" }), _jsx("input", { type: "number", value: minWager, step: "1", on: (e) => setMinWager(e.target.value), min: "1", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary" }), _jsx("p", { className: "text-muted text-xs", children: "Minimum coins per player" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Maximum Wager" }), _jsx("input", { type: "number", value: maxWager, step: "1", on: (e) => setMaxWager(e.target.value), min: "1", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary" }), _jsx("p", { className: "text-muted text-xs", children: "Maximum coins per player" })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-4 mb-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Closing Date" }), _jsx("input", { type: "datetime-local", value: closingDate.toISOString().slice(0, 16), on: (e) => setClosingDate(new Date(e.target.value)), className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Resolution Deadline" }), _jsx("input", { type: "datetime-local", value: resolutionDate.toISOString().slice(0, 16), on: (e) => setResolutionDate(new Date(e.target.value)), className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary" })] })] }), _jsx(ELButton, { variant: "primary", size: "large", fullWidth: true, onClick: handleCreate, className: "mt-6", children: "Create Bet" })] })] }) }));
};
