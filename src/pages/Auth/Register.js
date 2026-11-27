import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { ELButton } from '../../components/ui/button';
import { ELCard } from '../../components/ui/card';
import { auth } from '../../supabase';
export const Register = () => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const handleRegister = async () => {
        setLoading(true);
        setError('');
        if (password !== confirmPassword) {
            setError('Passwords do not match');
            setLoading(false);
            return;
        }
        if (username.length < 3) {
            setError('Username must be at least 3 characters');
            setLoading(false);
            return;
        }
        try {
            const { data, error: authError } = await auth.signUp(email, password);
            if (authError)
                throw authError;
            // Create profile with initial balance
            console.log('User registered, creating profile for:', username);
            console.log('Initial balance: 1,000 coins');
        }
        catch (e) {
            setError(e.message || 'Registration failed. This username/email may already be taken.');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsx("div", { className: "max-w-md mx-auto w-full", children: _jsxs(ELCard, { className: "p-8 md:p-12", children: [_jsx("h2", { className: "text-3xl font-bold text-primary text-center mb-8", children: "Create Account" }), error && (_jsx("div", { className: "mb-6 p-red-500/10 border-red-500 rounded-lg mb-6", children: _jsx("p", { className: "text-red-300 text-sm", children: error }) })), _jsxs("form", { onSubmit: (e) => {
                            e.preventDefault();
                            handleRegister();
                        }, children: [_jsxs("div", { className: "grid grid-cols-2 gap-4 mb-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Username" }), _jsx("input", { type: "text", value: username, onChange: (e) => setUsername(e.target.value), placeholder: "Choose a username", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true, minLength: 3, maxLength: 20 })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "you@email.com", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] })] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true, minLength: 6, maxLength: 100 })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Confirm Password" }), _jsx("input", { type: "password", value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] }), _jsx(ELButton, { variant: "primary", size: "large", fullWidth: true, type: "submit", disabled: loading, className: "mb-4", children: loading ? 'Creating account...' : 'Sign Up' }), _jsx("div", { className: "text-center mt-4", children: _jsxs("p", { className: "text-muted text-sm", children: ["Already have an account? ", _jsx("a", { href: "/login", className: "text-primary hover:underline", children: "Sign In" })] }) })] })] }) }) }));
};
