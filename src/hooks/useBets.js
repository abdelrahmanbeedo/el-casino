import { useEffect, useState } from 'react';
import { supabase } from '../supabase';
export function useBets() {
    const [bets, setBets] = useState([]);
    const [myWagers, setMyWagers] = useState([]);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        fetchBets();
    }, []);
    const fetchBets = async () => {
        try {
            const { data: { session } } = await supabase.auth.getSession();
            if (!session)
                return;
            // Fetch bets for user's groups - simplified for MVP
            const { data, error } = await supabase
                .from('bets')
                .select('*')
                .order('created_at', { ascending: false });
            if (error)
                throw error;
            setBets(data || []);
            setLoading(false);
        }
        catch (err) {
            console.error('Error fetching bets:', err);
            setLoading(false);
        }
    };
    const createBet = async (betData) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session)
            return;
        const outcomes = betData.outcomes.map(o => o.label);
        const odds = betData.outcomes.map(o => o.odd);
        const { error } = await supabase
            .from('bets')
            .insert({
            group_id: betData.group_id,
            creator_id: session.user.id,
            title: betData.title,
            description: betData.description,
            type: betData.type,
            outcomes,
            odds,
            min_wager: betData.min_wager,
            max_wager: betData.max_wager,
            closes_at: betData.closes_at,
            resolution_deadline: betData.resolution_deadline
        });
        if (error)
            throw error;
        fetchBets();
    };
    const placeWager = async (betId, outcome, amount) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session)
            return;
        // Get bet details
        const { data: bet, error: betError } = await supabase
            .from('bets')
            .select('*')
            .eq('id', betId)
            .single();
        if (betError)
            throw betError;
        // Check group membership
        const { data: member } = await supabase
            .from('group_members')
            .select('*')
            .eq('group_id', bet.group_id)
            .eq('user_id', session.user.id)
            .single();
        if (!member)
            throw new Error('Not a member of this group');
        // Check balance - get group wallet
        const { data: wallet } = await supabase
            .from('group_wallets')
            .select('balance')
            .eq('group_id', bet.group_id)
            .eq('user_id', session.user.id)
            .single();
        if (!wallet)
            throw new Error('Wallet not found');
        if (wallet.balance < amount)
            throw new Error('Insufficient balance');
        // Check if bet is still active
        if (bet.status !== 'active')
            throw new Error('Bet is not active');
        // Check wager limits
        if (amount < bet.min_wager || amount > bet.max_wager)
            throw new Error('Wager exceeds limits');
        // Calculate potential payout
        const outcomeIndex = bet.outcomes.indexOf(outcome);
        const odd = bet.odds[outcomeIndex];
        const potentialPayout = Math.round(amount * odd);
        // Begin transaction: deduct from wallet, record transaction, create wager
        const [txError, walletError, wagerError] = await Promise.allSettled([
            // Record transaction
            supabase
                .from('transactions')
                .insert({
                group_id: bet.group_id,
                user_id: session.user.id,
                type: 'wager',
                amount,
                balance_before: wallet.balance,
                balance_after: wallet.balance - amount,
                bet_id: bet.id,
                description: `Wager on "${bet.title}" - ${outcome}`
            })
                .select(),
            // Update wallet balance
            supabase
                .from('group_wallets')
                .update({ balance: wallet.balance - amount })
                .eq('group_id', bet.group_id)
                .eq('user_id', session.user.id)
                .select(),
            // Create wager record
            supabase
                .from('wagers')
                .insert({
                bet_id: bet.id,
                group_id: bet.group_id,
                user_id: session.user.id,
                outcome,
                amount,
                potential_payout,
                status: 'pending'
            })
                .select()
        ]);
        // Check for errors
        if (txError.status !== 'fulfilled' || txError.value.error) {
            const err = txError.status === 'rejected' ? txError : txError.value.error;
            throw new Error(err?.message || 'Failed to record transaction');
        }
        if (walletError.status !== 'fulfilled' || walletError.value.error) {
            const err = walletError.status === 'rejected' ? walletError : walletError.value.error;
            // Rollback: we should ideally refund, but for MVP we'll just throw
            throw new Error(err?.message || 'Failed to update wallet');
        }
        if (wagerError.status !== 'fulfilled' || wagerError.value.error) {
            const err = wagerError.status === 'rejected' ? wagerError : wagerError.value.error;
            // Rollback: refund the wager
            throw new Error(err?.message || 'Failed to place wager');
        }
        // Fetch updated data
        fetchBets();
        return { potentialPayout, outcome, amount };
    };
    const resolveBet = async (betId, winningOutcome) => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session)
            return;
        // Get bet
        const { data: bet, error: betError } = await supabase
            .from('bets')
            .select('*')
            .eq('id', betId)
            .single();
        if (betError)
            throw betError;
        if (bet.status !== 'active')
            throw new Error('Bet is not active');
        // Check creator permission
        if (bet.creator_id !== session.user.id)
            throw new Error('Unauthorized');
        // Update bet status
        await supabase
            .from('bets')
            .update({ status: 'resolved', resolved_at: new Date().toISOString() })
            .eq('id', betId);
        // Find all pending wagers for this bet
        const { data: wagers, error: wagersError } = await supabase
            .from('wagers')
            .select('*')
            .eq('bet_id', betId)
            .eq('status', 'pending');
        if (wagersError)
            throw wagersError;
        for (const wager of wagers || []) {
            // Find the matching outcome index and odd
            const outcomeIndex = bet.outcomes.indexOf(wager.outcome);
            const odd = bet.odds?.[outcomeIndex] || 1;
            const payout = Math.round(wager.amount * odd);
            if (wager.outcome === winningOutcome) {
                // Winner - credit payout to wallet
                await supabase
                    .from('group_wallets')
                    .update({ balance: bet.group_wallets.balance + payout })
                    .eq('group_id', bet.group_id)
                    .eq('user_id', wager.user_id);
                // Create win transaction
                await supabase
                    .from('transactions')
                    .insert({
                    group_id: bet.group_id,
                    user_id: wager.user_id,
                    type: 'win',
                    amount: payout,
                    balance_before: '', // In production, fetch current balance
                    balance_after: '', // In production, fetch new balance after payout
                    bet_id: bet.id,
                    description: `Win on "${bet.title}" - ${wager.outcome}`
                });
                // Update wager status to won
                await supabase
                    .from('wagers')
                    .update({ status: 'won' })
                    .eq('id', wager.id);
                // Create notification
                await supabase
                    .from('notifications')
                    .insert({
                    user_id: wager.user_id,
                    type: 'bet_won',
                    title: 'You Won!',
                    message: `Your wager on "${bet.title}" won ${payout} coins!`,
                    reference_id: bet.id
                });
            }
            else {
                // Loser - mark wager as lost
                await supabase
                    .from('wagers')
                    .update({ status: 'lost' })
                    .eq('id', wager.id);
            }
        }
        fetchBets();
    };
    return {
        bets,
        myWagers,
        loading,
        fetchBets,
        createBet,
        placeWager,
        resolveBet
    };
}
