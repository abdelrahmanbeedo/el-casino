import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { ELButton } from '../../components/ui/button';
import { ELCard } from '../../components/ui/card';
import { auth } from '../../supabase';
export const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const handleSend = async () => {
        setLoading(true);
        setError('');
        try {
            const { error } = await auth.resetPassword(email);
            if (error)
                throw error;
            setSent(true);
        }
        catch (e) {
            setError(e.message || 'Failed to send reset email');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx("div", { className: "min-h-screen bg-background py-12 px-6", children: _jsx("div", { className: "max-w-md mx-auto w-full", children: _jsxs(ELCard, { className: "p-8 md:p-12", children: [_jsx("h2", { className: "text-3xl font-bold text-primary text-center mb-8", children: sent ? 'Email Sent!' : 'Forgot Password' }), sent && (_jsx("div", { className: "mb-6 p-green-500/10 border-green-500 rounded-lg mb-6", children: _jsx("p", { className: "text-green-300 text-sm", children: "A password reset link has been sent to your email." }) })), error && (_jsx("div", { className: "mb-6 p-red-500/10 border-red-500 rounded-lg mb-6", children: _jsx("p", { className: "text-red-300 text-sm", children: error }) })), !sent && (_jsxs("form", { onSubmit: (e) => {
                            e.preventDefault();
                            handleSend();
                        }, children: [_jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-sm font-medium text-primary mb-2", children: "Email" }), _jsx("input", { type: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: "you@email.com", className: "w-full bg-primary/10 border border-primary/20 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors", required: true })] }), _jsx(ELButton, { variant: "primary", size: "large", fullWidth: true, disabled: loading, type: "submit", children: loading ? 'Sending...' : 'Send Reset Link' })] }))] }) }) }));
};
