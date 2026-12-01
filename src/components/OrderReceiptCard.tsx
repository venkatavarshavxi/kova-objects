import {Printer, ShieldCheck} from 'lucide-react';
import type {CurrencyCode, OrderReceipt} from '../types/store';
import {formatCurrency} from '../utils/format';
import {KovaMark} from './KovaMark';

interface OrderReceiptCardProps {
  order: OrderReceipt;
  currency: CurrencyCode;
  compact?: boolean;
  showPrintButton?: boolean;
}

export function OrderReceiptCard({
  order,
  currency,
  compact = false,
  showPrintButton = true,
}: OrderReceiptCardProps) {
  const issuedAt = new Date(order.createdAt);
  const formattedDate = Number.isNaN(issuedAt.getTime())
    ? order.createdAt
    : issuedAt.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });

  const shippingLabel =
    order.shippingMethod === 'express' ? 'Express Air Courier' : 'Standard Insured';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
      {/* Official Studio Header */}
      <div className="px-5 py-4 bg-slate-900 text-white flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <KovaMark className="w-6 h-6 text-white shrink-0" />
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] uppercase text-white">
              KOVA Objects Studio
            </p>
            <p className="text-[11px] text-slate-300 mt-0.5">
              42, 100ft Road, Indiranagar, Bengaluru 560038 &middot; GSTIN 29AABCK4021M1Z7
            </p>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <p className="text-[10px] uppercase tracking-[0.18em] text-slate-400 font-semibold">
            Tax Invoice &amp; Receipt
          </p>
          <p className="text-xs font-mono font-semibold text-white mt-0.5">{order.orderId}</p>
          <p className="text-[11px] text-slate-300 mt-0.5">{formattedDate}</p>
        </div>
      </div>

      {/* Customer & Payment Metadata */}
      <div
        className={`grid grid-cols-1 ${
          compact ? 'gap-4' : 'sm:grid-cols-2 gap-5'
        } px-5 py-4 bg-slate-50/80 border-b border-slate-200 text-xs`}
      >
        <div className="space-y-1">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Billed &amp; Delivered To
          </p>
          <p className="font-semibold text-slate-900">{order.shippingAddress.fullName}</p>
          <p className="text-slate-600">{order.shippingAddress.street}</p>
          <p className="text-slate-600">
            {order.shippingAddress.city}
            {order.shippingAddress.state ? `, ${order.shippingAddress.state}` : ''}{' '}
            <span className="font-mono">{order.shippingAddress.postalCode}</span>
          </p>
          <p className="text-slate-500 font-mono text-[11px]">
            {order.shippingAddress.phone} &middot; {order.shippingAddress.email}
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Payment &amp; Dispatch
          </p>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Status</span>
            <span
              className={`font-semibold ${
                order.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {order.paymentStatus === 'paid' ? 'Paid & Verified' : 'Cash on Delivery Pending'}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Method</span>
            <span className="font-medium text-slate-900 text-right">{order.paymentLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Courier</span>
            <span className="font-medium text-slate-900 text-right">{shippingLabel}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500">Transaction ID</span>
            <span className="font-mono text-[11px] text-slate-800 truncate max-w-[180px]">
              {order.transactionId}
            </span>
          </div>
        </div>
      </div>

      {/* Itemized Order Lines with Photos */}
      <div className="px-5 py-4 divide-y divide-slate-200">
        {order.items.map((item, idx) => (
          <div
            key={`${item.productId}-${item.variantId}-${idx}`}
            className="py-3 first:pt-0 last:pb-0 flex items-center gap-3.5"
          >
            <div className="w-14 h-14 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
              <img
                src={item.imageUrl}
                alt={`${item.productName} — ${item.variantName}`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{item.productName}</p>
              <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                Finish: {item.variantName} &middot;{' '}
                <span className="font-mono text-slate-500">{item.sku}</span>
              </p>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                {formatCurrency(item.unitPriceCents, currency)} &times; {item.quantity}
              </p>
            </div>

            <div className="text-right shrink-0">
              <p className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                {formatCurrency(item.lineTotalCents, currency)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Subtotal, Discount, Shipping, GST & Grand Total */}
      <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 space-y-2 text-xs">
        <div className="flex items-center justify-between text-slate-600">
          <span>Subtotal</span>
          <span className="font-mono tabular-nums text-slate-900">
            {formatCurrency(order.amounts.subtotalCents, currency)}
          </span>
        </div>

        {order.amounts.discountCents > 0 && (
          <div className="flex items-center justify-between text-emerald-700 font-medium">
            <span>
              Discount {order.amounts.promoCode ? `(${order.amounts.promoCode})` : ''}
            </span>
            <span className="font-mono tabular-nums">
              -{formatCurrency(order.amounts.discountCents, currency)}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between text-slate-600">
          <span>Shipping ({shippingLabel})</span>
          <span className="font-mono tabular-nums text-slate-900">
            {order.amounts.shippingCents === 0
              ? 'Free'
              : formatCurrency(order.amounts.shippingCents, currency)}
          </span>
        </div>

        <div className="flex items-center justify-between text-slate-600">
          <span>Estimated GST (3%)</span>
          <span className="font-mono tabular-nums text-slate-900">
            {formatCurrency(order.amounts.taxCents, currency)}
          </span>
        </div>

        <div className="pt-2.5 border-t border-slate-200 flex items-baseline justify-between">
          <span className="text-sm font-semibold text-slate-900">
            {order.paymentStatus === 'paid' ? 'Total Paid' : 'Amount Due on Delivery'}
          </span>
          <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
            {formatCurrency(order.amounts.totalCents, currency)}
          </span>
        </div>
      </div>

      {/* Verification Footer & Print Action */}
      <div className="px-5 py-3 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-500">
        <div className="inline-flex items-center gap-1.5 min-w-0">
          <ShieldCheck className="w-3.5 h-3.5 text-blue-700 shrink-0" />
          <span className="truncate font-mono">
            Receipt Sig: {order.receiptSignature.slice(0, 16)} &middot; support@kovaobjects.in
          </span>
        </div>
        {showPrintButton && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Receipt</span>
          </button>
        )}
      </div>
    </div>
  );
}
