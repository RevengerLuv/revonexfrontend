import React from 'react';
import { motion } from 'framer-motion';
import { X, RefreshCw, CreditCard, Clock, AlertCircle } from 'lucide-react';
import { checkTimeWindow } from '../../utils/orderWindowUtils';

/**
 * Shared component for Cancel, Return, and Refund buttons.
 * Logic is centralized here to ensure consistency across all storefront templates.
 * @param {object} order - The order object.
 * @param {object} settings - The ecommerce settings for the store.
 * @param {string} variant - Styling variant ('modern', 'elegant', 'bold', 'dark', 'portfolio').
 * @param {function} onAction - Callback for when an action is clicked.
 */
export default function OrderActionButtons({ order, settings, variant = 'modern', onAction }) {
  if (!order || !settings) return null;

  const currentStatus = order.currentStatus;
  
  // ── Cancellation Logic ───────────────────────────────────────────────────
  const cancelAllowed = settings.allowCancellations;
  const cancellableStatuses = ['PLACED', 'CONFIRMED', 'PACKED'];
  const isInCancellableStatus = cancellableStatuses.includes(currentStatus);
  const cancelWindowHrs = settings.cancellationWindowHours;

  let canCancel = false;
  let cancelWindowExpired = false;

  if (cancelAllowed && isInCancellableStatus) {
    if (cancelWindowHrs === 0) {
      canCancel = true;
    } else {
      const { isOpen } = checkTimeWindow(order.createdAt, cancelWindowHrs);
      canCancel = isOpen;
      cancelWindowExpired = !isOpen;
    }
  }

  // ── Return Logic ──────────────────────────────────────────────────────────
  const returnAllowed = settings.allowReturns;
  const isDelivered = currentStatus === 'DELIVERED';
  const returnWindowDays = settings.returnWindowDays;
  const returnWindowHrs = returnWindowDays * 24;

  let deliveredAt = null;
  if (isDelivered && order.timeline) {
    const delStep = [...order.timeline].reverse().find(t => t.status === 'DELIVERED');
    if (delStep) deliveredAt = delStep.date;
  }

  let canReturn = false;
  let returnWindowExpired = false;

  if (returnAllowed && isDelivered && deliveredAt) {
    if (returnWindowHrs === 0) {
      canReturn = true;
    } else {
      const { isOpen } = checkTimeWindow(deliveredAt, returnWindowHrs);
      canReturn = isOpen;
      returnWindowExpired = !isOpen;
    }
  }

  // ── Refund Logic ──────────────────────────────────────────────────────────
  const refundAllowed = settings.offerRefunds;
  const isCancelled = currentStatus === 'CANCELLED';
  const hasReturnInitiated = order.returnInitiated === true;
  const canRefund = refundAllowed && (isCancelled || hasReturnInitiated);

  // ── Variant Styling ───────────────────────────────────────────────────────
  const getStyles = () => {
    switch (variant) {
      case 'elegant':
        return {
          container: "flex flex-wrap gap-2 mt-4",
          button: "px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2",
          cancel: "bg-red-50 text-red-600 hover:bg-red-100",
          return: "bg-indigo-50 text-indigo-600 hover:bg-indigo-100",
          refund: "bg-green-50 text-green-600 hover:bg-green-100",
          disabled: "bg-gray-50 text-gray-400 cursor-not-allowed opacity-60"
        };
      case 'bold':
        return {
          container: "flex flex-wrap gap-3 mt-4",
          button: "px-5 py-2.5 rounded-none border-2 text-sm font-black uppercase tracking-tighter transition-all flex items-center gap-2",
          cancel: "border-black bg-white hover:bg-red-500 hover:text-white",
          return: "border-black bg-white hover:bg-blue-500 hover:text-white",
          refund: "border-black bg-white hover:bg-green-500 hover:text-white",
          disabled: "border-gray-200 text-gray-300 pointer-events-none"
        };
      case 'dark':
        return {
          container: "flex flex-wrap gap-2 mt-4",
          button: "px-4 py-2 rounded-xl text-sm font-bold border backdrop-blur-md transition-all flex items-center gap-2",
          cancel: "bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20",
          return: "bg-blue-500/10 border-blue-500/30 text-blue-400 hover:bg-blue-500/20",
          refund: "bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20",
          disabled: "bg-white/5 border-white/10 text-white/20 opacity-50"
        };
      case 'portfolio':
        return {
          container: "flex flex-wrap gap-2 mt-4",
          button: "px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all flex items-center gap-2",
          cancel: "bg-gray-100 text-red-500 hover:bg-red-500 hover:text-white",
          return: "bg-gray-100 text-blue-500 hover:bg-blue-500 hover:text-white",
          refund: "bg-gray-100 text-green-500 hover:bg-green-500 hover:text-white",
          disabled: "bg-gray-50 text-gray-300"
        };
      default: // Modern / Storefront
        return {
          container: "flex flex-wrap gap-2 mt-4",
          button: "px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2",
          cancel: "bg-red-50 text-red-600 hover:bg-red-100 hover:shadow-md",
          return: "bg-blue-50 text-blue-600 hover:bg-blue-100 hover:shadow-md",
          refund: "bg-green-50 text-green-600 hover:bg-green-100 hover:shadow-md",
          disabled: "bg-gray-50 text-gray-400 opacity-60 grayscale"
        };
    }
  };

  const styles = getStyles();

  return (
    <div className={styles.container}>
      {canCancel && (
        <motion.button 
          whileTap={{ scale: 0.95 }}
          onClick={() => onAction('CANCEL', order)}
          className={`${styles.button} ${styles.cancel}`}
        >
          <X size={14} /> Cancel Order
        </motion.button>
      )}

      {cancelWindowExpired && (
        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase py-2 bg-gray-50 px-3 rounded-lg border border-gray-100">
          <Clock size={10} /> Cancellation Window Closed
        </div>
      )}

      {canReturn && (
        <motion.button 
          whileTap={{ scale: 0.95 }}
          onClick={() => onAction('RETURN', order)}
          className={`${styles.button} ${styles.return}`}
        >
          <RefreshCw size={14} /> Return Order
        </motion.button>
      )}

      {returnWindowExpired && (
        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase py-2 bg-gray-50 px-3 rounded-lg border border-gray-100">
          <Clock size={10} /> Return Window Closed
        </div>
      )}

      {canRefund && (
        <motion.button 
          whileTap={{ scale: 0.95 }}
          onClick={() => onAction('REFUND', order)}
          className={`${styles.button} ${styles.refund}`}
        >
          <CreditCard size={14} /> Request Refund
        </motion.button>
      )}
    </div>
  );
}
