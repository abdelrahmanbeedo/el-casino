import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { ELButton } from '../../components/ui/button';
import { ELCard } from '../../components/ui/card';
import { auth } from '../../supabase';
export const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const handleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const { data, error: authError } = await auth.signIn(email, password);
            if (authError)
                throw authError;
            console.log('Login successful', data);
        }
        catch (e) {
            setError(e.message || 'Login failed. Please check your credentials.');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsx("div", { className: "max-w-md mx-auto w-full", children: _jsxs(ELCard, { className: "p-8 md:p-12", children: [_jsx("h2", { className: "text-3xl font-bold text-primary text-center mb-8", children: "Welcome Back" }), error && (_jsx("div", { className: "mb-6 p-red-500/10 border-red-500 rounded-lg mb-6", children: _jsx("p", { className: "text-red-300 text-sm", children: error }) })), _jsxs("form", { onSubmit: (e) => {
                            e.preventDefault();
                            handleLogin();
                        }, children: [_jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "you@email.com", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] }), _jsxs("div", { className: "mb-6", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Password" }), _jsx("input", { type: "password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] }), _jsx(ELButton, { variant: "primary", size: "large", fullWidth: true, type: "submit", disabled: loading, className: "mb-4", children: loading ? 'Signing in...' : 'Sign In' }), _jsx("div", { className: "text-center mt-4", children: _jsx("a", { href: "/forgot-password", className: "text-primary hover:underline text-sm", children: "Forgot password?" }) })] })] }) }) }));
};
