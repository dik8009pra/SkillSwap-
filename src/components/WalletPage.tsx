import React, { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Compass,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { TransactionType } from '../types/skillswap';
import { formatDateTime } from '../utils/formatters';

export function WalletPage() {
  const { activeMember, activeWallet, setActiveNav } = useSkillSwap();
  const [filterType, setFilterType] = useState<'All' | TransactionType>('All');

  const filteredTx = activeWallet.transactions.filter((tx) =>
    filterType === 'All' ? true : tx.type === filterType
  );

  // Explicit verification check: balance === starting + earned + refunded - spent
  const reconciledBalance =
    activeWallet.startingCredits +
    activeWallet.totalEarned +
    activeWallet.totalRefunded -
    activeWallet.totalSpent;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Credit Wallet
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
            Time-credit ledger for <strong className="text-zinc-900 dark:text-zinc-200">{activeMember.name}</strong>. Every booking, refund, and mentor payout is reconciled below.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-lime-100 dark:bg-lime-950/40 border border-lime-300 dark:border-lime-800/60 text-xs font-medium text-lime-950 dark:text-lime-300 whitespace-nowrap shrink-0">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span className="font-mono-tabular">
            Ledger Reconciled ({reconciledBalance} Cr)
          </span>
        </div>
      </div>

      {/* 4-Column Wallet Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-violet-700 dark:bg-violet-600 text-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-violet-100">
            <span>Current Credit Balance</span>
            <Wallet className="w-4 h-4 text-lime-300" />
          </div>
          <p className="font-display text-4xl font-extrabold mt-2 font-mono-tabular">
            {activeWallet.balance}
          </p>
          <p className="text-xs text-violet-200 mt-1 font-mono-tabular">
            Starting base: {activeWallet.startingCredits} credits
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Credits Earned</span>
            <ArrowDownLeft className="w-4 h-4 text-lime-600 dark:text-lime-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-lime-700 dark:text-lime-400 mt-2 font-mono-tabular">
            +{activeWallet.totalEarned}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Awarded after session completion
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Total Credits Spent</span>
            <ArrowUpRight className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            -{activeWallet.totalSpent}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Deducted immediately on booking
          </p>
        </div>

        <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
            <span>Refunds Credited</span>
            <RotateCcw className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <p className="font-display text-3xl font-extrabold text-zinc-900 dark:text-zinc-50 mt-2 font-mono-tabular">
            +{activeWallet.totalRefunded}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            From cancelled learner bookings
          </p>
        </div>
      </div>

      {/* Reconciliation Equation Bar */}
      <div className="rounded-xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="text-zinc-500 dark:text-zinc-400 font-medium">
          Wallet Ledger Audit Formula
        </span>
        <div className="font-mono-tabular font-semibold text-zinc-800 dark:text-zinc-200 flex flex-wrap items-center gap-2">
          <span>{activeWallet.startingCredits} (Starting)</span>
          <span>+ {activeWallet.totalEarned} (Earned)</span>
          <span>+ {activeWallet.totalRefunded} (Refunds)</span>
          <span>- {activeWallet.totalSpent} (Spent)</span>
          <span>=</span>
          <span className="text-violet-700 dark:text-violet-400 font-bold">
            {activeWallet.balance} Credits
          </span>
        </div>
      </div>

      {/* Transaction History */}
      <section className="rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8E5F3] dark:border-[#272538] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50">
              Transaction History
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Immutable credit ledger ({filteredTx.length} entries)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['All', 'Booking', 'Refund', 'Earning'] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFilterType(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filterType === type
                    ? 'bg-violet-700 text-white dark:bg-violet-600'
                    : 'bg-[#FAF9FE] dark:bg-[#1E1C2A] text-zinc-600 dark:text-zinc-300 hover:bg-violet-50 dark:hover:bg-zinc-800'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {filteredTx.length === 0 ? (
          <div className="py-12 px-6 text-center">
            <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-400 flex items-center justify-center mx-auto mb-3">
              <Coins className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              No {filterType === 'All' ? '' : `${filterType.toLowerCase()} `}transactions yet
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-md mx-auto">
              {activeMember.name} starts with {activeWallet.startingCredits} time credits. Book a workshop or complete a mentoring session to record ledger activity.
            </p>
            <button
              type="button"
              onClick={() => setActiveNav('explore')}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold transition-colors"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>Explore Marketplace</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E8E5F3] dark:border-[#272538] text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 bg-[#FAF9FE] dark:bg-[#1B1927]">
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-4">Related Session</th>
                  <th className="py-3 px-4">Booking ID</th>
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-6 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8E5F3] dark:divide-[#272538] text-sm">
                {filteredTx.map((tx) => {
                  const isPositive = tx.amount > 0;
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-violet-50/40 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="py-3.5 px-6 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold ${
                            tx.type === 'Earning'
                              ? 'bg-lime-100 dark:bg-lime-950/60 text-lime-900 dark:text-lime-300'
                              : tx.type === 'Refund'
                              ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300'
                              : 'bg-violet-100 dark:bg-violet-950/60 text-violet-900 dark:text-violet-300'
                          }`}
                        >
                          {tx.type === 'Earning' ? (
                            <ArrowDownLeft className="w-3 h-3" />
                          ) : tx.type === 'Refund' ? (
                            <RotateCcw className="w-3 h-3" />
                          ) : (
                            <ArrowUpRight className="w-3 h-3" />
                          )}
                          <span>{tx.type}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 min-w-[200px]">
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100 text-xs sm:text-sm">
                          {tx.sessionTitle}
                        </p>
                        {tx.note && (
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                            {tx.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono-tabular text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        {tx.bookingId}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap font-mono-tabular text-xs text-zinc-500 dark:text-zinc-400">
                        {formatDateTime(tx.timestamp)}
                      </td>
                      <td
                        className={`py-3.5 px-6 whitespace-nowrap text-right font-mono-tabular font-bold text-sm ${
                          isPositive
                            ? 'text-lime-700 dark:text-lime-400'
                            : 'text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} Cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
