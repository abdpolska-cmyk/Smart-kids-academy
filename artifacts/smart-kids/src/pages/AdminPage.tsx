import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Crown, CheckCircle2, XCircle, Users, Clock, RefreshCw } from 'lucide-react';
import {
  useListPendingPayments,
  useListAllUsers,
  useApprovePayment,
  useRejectPayment,
  getListPendingPaymentsQueryKey,
  getListAllUsersQueryKey,
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';

interface AdminPageProps {
  adminTelegramId: string;
}

export default function AdminPage({ adminTelegramId }: AdminPageProps) {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'pending' | 'users'>('pending');
  const [enlargedImage, setEnlargedImage] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);

  const { data: pendingPayments = [], isLoading: loadingPayments, refetch: refetchPayments } =
    useListPendingPayments(
      { telegramId: adminTelegramId },
      { query: { queryKey: getListPendingPaymentsQueryKey({ telegramId: adminTelegramId }) } }
    );

  const { data: allUsers = [], isLoading: loadingUsers } =
    useListAllUsers(
      { telegramId: adminTelegramId },
      { query: { queryKey: getListAllUsersQueryKey({ telegramId: adminTelegramId }) } }
    );

  const approve = useApprovePayment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPaymentsQueryKey({ telegramId: adminTelegramId }) });
        queryClient.invalidateQueries({ queryKey: getListAllUsersQueryKey({ telegramId: adminTelegramId }) });
        setActionMsg('✅ ክፍያ ተቀባይነት አግኝቷል! ትምህርቶቹ ለ30 ቀናት ተከፍተዋል።');
        setTimeout(() => setActionMsg(null), 4000);
      },
    },
  });

  const reject = useRejectPayment({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPaymentsQueryKey({ telegramId: adminTelegramId }) });
        setActionMsg('❌ ክፍያው ተቀባይነት አላገኘም።');
        setTimeout(() => setActionMsg(null), 3000);
      },
    },
  });

  const handleApprove = (paymentId: number) => {
    approve.mutate({ data: { paymentId, adminTelegramId } });
  };

  const handleReject = (paymentId: number) => {
    reject.mutate({ data: { paymentId, adminTelegramId } });
  };

  return (
    <div className="min-h-full flex flex-col">
      {/* Header */}
      <div className="px-6 pt-6 pb-4 bg-white border-b border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-gradient-secondary rounded-[14px] flex items-center justify-center">
            <Crown size={20} className="text-yellow-900 fill-yellow-900" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-slate-800">የአስተዳዳሪ ፓናል</h1>
            <p className="text-xs font-sans text-slate-400">ID: {adminTelegramId}</p>
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('pending')}
            className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'pending'
                ? 'bg-primary text-white shadow-md shadow-primary/30'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Clock size={15} />
            ያልተረጋገጡ ({pendingPayments.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex-1 py-2.5 rounded-xl font-display font-bold text-sm transition-colors flex items-center justify-center gap-2 ${
              activeTab === 'users'
                ? 'bg-primary text-white shadow-md shadow-primary/30'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Users size={15} />
            ተጠቃሚዎች ({allUsers.length})
          </button>
        </div>
      </div>

      {/* Action message toast */}
      {actionMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mx-6 mt-4 bg-slate-800 text-white text-sm font-sans font-semibold px-4 py-3 rounded-[14px] text-center"
        >
          {actionMsg}
        </motion.div>
      )}

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-4 pb-28">
        {activeTab === 'pending' && (
          <div className="flex flex-col gap-4">
            {/* Refresh button */}
            <button
              onClick={() => refetchPayments()}
              className="self-end flex items-center gap-1.5 text-xs font-sans font-semibold text-primary"
            >
              <RefreshCw size={13} />
              አዙር
            </button>

            {loadingPayments ? (
              <div className="flex flex-col gap-3">
                {[1, 2].map((i) => (
                  <div key={i} className="bg-slate-100 rounded-[20px] h-48 animate-pulse" />
                ))}
              </div>
            ) : pendingPayments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={28} className="text-slate-400" />
                </div>
                <div>
                  <p className="font-display font-bold text-slate-600 text-lg">ምንም ያልተረጋገጠ ክፍያ የለም</p>
                  <p className="text-xs font-sans text-slate-400 mt-1">አዲስ ክፍያ ሲገባ እዚህ ይታያል።</p>
                </div>
              </div>
            ) : (
              pendingPayments.map((payment) => (
                <motion.div
                  key={payment.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden"
                >
                  {/* Screenshot preview */}
                  <button
                    className="w-full h-44 bg-slate-100 overflow-hidden block"
                    onClick={() => setEnlargedImage(payment.screenshotData)}
                  >
                    <img
                      src={payment.screenshotData}
                      alt="Payment screenshot"
                      className="w-full h-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 bg-black/20 transition-opacity">
                      <span className="text-white text-xs font-bold bg-black/50 px-3 py-1 rounded-full">ያሳልፉ</span>
                    </div>
                  </button>

                  {/* Info */}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-display font-bold text-slate-800 text-base">{payment.userName}</p>
                      <span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                        ይጠብቃል
                      </span>
                    </div>
                    <p className="text-xs font-sans text-slate-400 mb-4">
                      ID: {payment.telegramId} •{' '}
                      {payment.createdAt
                        ? new Date(payment.createdAt).toLocaleDateString('am-ET', {
                            year: 'numeric', month: 'short', day: 'numeric',
                          })
                        : '—'}
                    </p>

                    {/* Action buttons */}
                    <div className="flex gap-3">
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleApprove(payment.id)}
                        disabled={approve.isPending}
                        className="flex-1 bg-emerald-500 text-white font-display font-bold text-sm py-3 rounded-[14px] flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        <CheckCircle2 size={16} />
                        አጽድቅ
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleReject(payment.id)}
                        disabled={reject.isPending}
                        className="flex-1 bg-slate-100 text-slate-700 font-display font-bold text-sm py-3 rounded-[14px] flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        <XCircle size={16} />
                        ውድቅ
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="flex flex-col gap-3">
            {loadingUsers ? (
              <div className="flex flex-col gap-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-slate-100 rounded-[16px] h-16 animate-pulse" />
                ))}
              </div>
            ) : allUsers.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center gap-4">
                <p className="font-display font-bold text-slate-600">ምንም ተጠቃሚ የለም</p>
              </div>
            ) : (
              allUsers.map((user, i) => {
                const isPaid = user.subscriptionStatus === 'paid';
                const expiry = user.expiryDate
                  ? new Date(user.expiryDate).toLocaleDateString('am-ET', { month: 'short', day: 'numeric', year: 'numeric' })
                  : null;
                return (
                  <motion.div
                    key={user.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className="bg-white rounded-[18px] border border-slate-100 shadow-sm p-4 flex items-center gap-4"
                  >
                    <div className="w-11 h-11 bg-primary/10 rounded-full flex items-center justify-center font-display font-bold text-primary text-lg shrink-0">
                      {user.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-display font-bold text-slate-800 text-base truncate">{user.name}</p>
                      {user.childName && <p className="text-xs font-sans text-slate-500">ተማሪ: {user.childName}{user.grade ? ` · ${user.grade}` : ''}</p>}
                      <p className="text-xs font-sans text-slate-400">ID: {user.telegramId}</p>
                      {expiry && <p className="text-xs font-sans text-slate-400">ያልቃል: {expiry}</p>}
                    </div>
                    <span
                      className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 ${
                        isPaid
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isPaid ? 'ያዋጣ' : 'ያላዋጣ'}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Enlarged image overlay */}
      {enlargedImage && (
        <motion.div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setEnlargedImage(null)}
        >
          <img src={enlargedImage} alt="Screenshot" className="max-w-full max-h-full rounded-2xl" />
        </motion.div>
      )}
    </div>
  );
}
