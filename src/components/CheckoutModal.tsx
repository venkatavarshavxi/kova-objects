import {
  CheckCircle2,
  CreditCard,
  KeyRound,
  Lock,
  ShieldCheck,
  Smartphone,
  Truck,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import {TAX_RATE, evaluatePromoCode} from '../data/catalog';
import {OrderReceiptCard} from './OrderReceiptCard';
import type {
  AmountBreakdown,
  CartItem,
  CurrencyCode,
  DemoUser,
  OrderReceipt,
  PaymentMethodType,
  Product,
  ShippingAddress,
  ShippingMethod,
  VerifiedLineItem,
} from '../types/store';
import {
  detectCardBrand,
  formatCardNumber,
  formatCurrency,
  isValidExpiry,
  luhnCheck,
} from '../utils/format';

interface CheckoutModalProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  promoCode: string;
  currentUser: DemoUser | null;
  defaultAddress: ShippingAddress | null;
  onSaveDefaultAddress: (address: ShippingAddress | null) => void;
  onOrderComplete: (order: OrderReceipt) => void;
}

type CheckoutStep = 'shipping' | 'payment' | 'challenge' | 'receipt';

interface DemoSession {
  sessionId: string;
  items: VerifiedLineItem[];
  amounts: AmountBreakdown;
  shippingMethod: ShippingMethod;
}

const EMPTY_ADDRESS: ShippingAddress = {
  fullName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

function randomHex(len: number): string {
  const bytes = new Uint8Array(len);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function CheckoutModal({
  open,
  onClose,
  items,
  products,
  currency,
  promoCode,
  currentUser,
  defaultAddress,
  onSaveDefaultAddress,
  onOrderComplete,
}: CheckoutModalProps) {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS);
  const [defaultChoice, setDefaultChoice] = useState<'yes' | 'no' | null>(null);
  const [askDefaultPrompt, setAskDefaultPrompt] = useState(false);
  const [usingDefaultAddress, setUsingDefaultAddress] = useState(false);
  const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('standard');
  const [session, setSession] = useState<DemoSession | null>(null);

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('card');
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  const [demoOtp, setDemoOtp] = useState('');
  const [cardSummary, setCardSummary] = useState<{brand: string; last4: string} | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStep('shipping');
      setSession(null);
      setReceipt(null);
      setOtpInput('');
      setError(null);
      setAskDefaultPrompt(false);
      if (defaultAddress) {
        setAddress(defaultAddress);
        setUsingDefaultAddress(true);
        setDefaultChoice('no');
      } else {
        setAddress((prev) => ({
          ...EMPTY_ADDRESS,
          ...prev,
          fullName: prev.fullName || currentUser?.fullName || '',
          email: prev.email || currentUser?.email || '',
        }));
        setUsingDefaultAddress(false);
        setDefaultChoice(null);
      }
    }
  }, [open, currentUser, defaultAddress]);

  if (!open) return null;

  const resolvedLineItems: VerifiedLineItem[] = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      const variant = product?.variants.find((v) => v.id === item.variantId);
      if (!product || !variant) return null;
      const unitPriceCents = product.priceCents + (variant.priceDeltaCents ?? 0);
      return {
        productId: product.id,
        variantId: variant.id,
        productName: product.name,
        variantName: variant.name,
        sku: variant.sku,
        unitPriceCents,
        quantity: item.quantity,
        lineTotalCents: unitPriceCents * item.quantity,
        imageUrl: variant.imageUrl ?? product.imageUrl,
      };
    })
    .filter((x): x is VerifiedLineItem => x !== null);

  const previewSubtotal = resolvedLineItems.reduce((sum, item) => sum + item.lineTotalCents, 0);
  const previewPromo = evaluatePromoCode(promoCode, previewSubtotal, shippingMethod);
  const previewBaseShipping =
    shippingMethod === 'express' ? 19900 : previewSubtotal >= 150000 ? 0 : 9900;
  const previewShippingCents = previewPromo.freeShipping ? 0 : previewBaseShipping;
  const previewTaxableCents = Math.max(0, previewSubtotal - previewPromo.discountCents);
  const previewTaxCents = Math.round(previewTaxableCents * TAX_RATE);
  const previewTotalCents = previewTaxableCents + previewShippingCents + previewTaxCents;

  function handleAddressFieldChange(patch: Partial<ShippingAddress>) {
    setAddress((prev) => ({...prev, ...patch}));
    if (usingDefaultAddress) {
      setUsingDefaultAddress(false);
      setDefaultChoice(null);
    }
    setAskDefaultPrompt(false);
  }

  function fillDemoAddress() {
    setAddress({
      fullName: currentUser?.fullName || 'Arjun Reddy',
      email: currentUser?.email || 'arjun.reddy@example.com',
      phone: '+91 98490 12345',
      street: '14 Jubilee Hills Road No. 36',
      city: 'Hyderabad',
      state: 'Telangana',
      postalCode: '500033',
      country: 'India',
    });
    setUsingDefaultAddress(false);
    setDefaultChoice(null);
    setAskDefaultPrompt(false);
    setError(null);
  }

  function fillDemoCard() {
    setCardholderName(address.fullName || currentUser?.fullName || 'Arjun Reddy');
    setCardNumber('4242 4242 4242 4242');
    setCardExpiry('12/28');
    setCardCvv('424');
    setError(null);
  }

  function proceedToPaymentStep(shouldSaveAsDefault: boolean) {
    if (shouldSaveAsDefault) {
      onSaveDefaultAddress({...address});
    }

    const promo = evaluatePromoCode(promoCode, previewSubtotal, shippingMethod);
    const baseShipping =
      shippingMethod === 'express' ? 19900 : previewSubtotal >= 150000 ? 0 : 9900;
    const shippingCents = promo.freeShipping ? 0 : baseShipping;
    const taxableCents = Math.max(0, previewSubtotal - promo.discountCents);
    const taxCents = Math.round(taxableCents * TAX_RATE);
    const totalCents = taxableCents + shippingCents + taxCents;

    setAskDefaultPrompt(false);
    setSession({
      sessionId: `cs_demo_${randomHex(6)}`,
      items: resolvedLineItems,
      amounts: {
        subtotalCents: previewSubtotal,
        discountCents: promo.discountCents,
        shippingCents,
        taxCents,
        totalCents,
        promoCode: promo.code,
      },
      shippingMethod,
    });
    setStep('payment');
  }

  function handleContinueToPayment(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (
      address.fullName.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim()) ||
      address.phone.replace(/\D/g, '').length < 7 ||
      address.street.trim().length < 4 ||
      address.city.trim().length < 2 ||
      address.postalCode.trim().length < 3
    ) {
      setError('Please enter a complete shipping address and valid contact details.');
      return;
    }

    if (!usingDefaultAddress && defaultChoice === null) {
      setAskDefaultPrompt(true);
      return;
    }

    proceedToPaymentStep(!usingDefaultAddress && defaultChoice === 'yes');
  }

  function buildCompletedReceipt(
    activeSession: DemoSession,
    method: PaymentMethodType,
    paymentLabel: string,
    paymentStatus: 'paid' | 'cod_pending',
  ): OrderReceipt {
    const orderNum = Math.floor(100000 + Math.random() * 900000);
    return {
      orderId: `ORD-${new Date().getFullYear()}-${orderNum}`,
      transactionId: `tx_demo_${randomHex(8)}`,
      sessionId: activeSession.sessionId,
      status: 'confirmed',
      trackingStatus: 'confirmed',
      paymentStatus,
      paymentMethod: method,
      paymentLabel,
      currency,
      createdAt: new Date().toISOString(),
      items: activeSession.items,
      amounts: activeSession.amounts,
      shippingMethod: activeSession.shippingMethod,
      shippingAddress: address,
      receiptSignature: randomHex(16),
    };
  }

  function handleAuthorizePayment(e: React.FormEvent) {
    e.preventDefault();
    if (!session) return;
    setError(null);

    if (paymentMethod === 'card') {
      const cleanDigits = cardNumber.replace(/\D/g, '');
      if (cardholderName.trim().length < 2) {
        setError('Cardholder name is required.');
        return;
      }
      if (!luhnCheck(cleanDigits)) {
        setError('Card number did not pass Luhn checksum verification.');
        return;
      }
      const match = cardExpiry.trim().match(/^(\d{1,2})\s*\/\s*(\d{2,4})$/);
      if (!match || !isValidExpiry(Number(match[1]), Number(match[2]))) {
        setError('Enter a valid non-expired date in MM/YY format.');
        return;
      }
      const brand = detectCardBrand(cleanDigits);
      const expectedCvvLen = brand === 'Amex' ? 4 : 3;
      if (!new RegExp(`^\\d{${expectedCvvLen}}$`).test(cardCvv.trim())) {
        setError(`Enter a valid ${expectedCvvLen}-digit CVV code.`);
        return;
      }

      const generatedOtp = String(Math.floor(100000 + Math.random() * 900000));
      setDemoOtp(generatedOtp);
      setCardSummary({brand, last4: cleanDigits.slice(-4)});
      setOtpInput('');
      setStep('challenge');
      return;
    }

    if (paymentMethod === 'upi') {
      if (!/^[a-zA-Z0-9._-]{2,}@[a-zA-Z0-9]{2,}$/.test(upiId.trim())) {
        setError('Enter a valid UPI ID (for example, name@okbank).');
        return;
      }
      const completed = buildCompletedReceipt(session, 'upi', `UPI (${upiId.trim()})`, 'paid');
      setReceipt(completed);
      setStep('receipt');
      onOrderComplete(completed);
      return;
    }

    const completed = buildCompletedReceipt(
      session,
      'cod',
      'Cash / Card on Delivery',
      'cod_pending',
    );
    setReceipt(completed);
    setStep('receipt');
    onOrderComplete(completed);
  }

  function handleConfirm3ds(e: React.FormEvent) {
    e.preventDefault();
    if (!session || !cardSummary) return;
    setError(null);

    if (otpInput.trim() !== demoOtp) {
      setError('Incorrect 6-digit verification code. Use the Demo Sandbox OTP shown above.');
      return;
    }

    const completed = buildCompletedReceipt(
      session,
      'card',
      `${cardSummary.brand} •••• ${cardSummary.last4}`,
      'paid',
    );
    setReceipt(completed);
    setStep('receipt');
    onOrderComplete(completed);
  }

  const detectedBrand = detectCardBrand(cardNumber);
  const rawDigits = cardNumber.replace(/\D/g, '');
  const cardLuhnValid = rawDigits.length >= 13 && luhnCheck(rawDigits);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-[2px] p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Secure Payment Gateway Checkout"
    >
      <div className="bg-white border border-slate-200 rounded-xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Secure Checkout Demo</h2>
              <p className="text-xs text-slate-500">
                {step === 'shipping' && 'Step 1 of 3 · Delivery Address'}
                {step === 'payment' && 'Step 2 of 3 · Payment Gateway Simulation'}
                {step === 'challenge' && 'Step 3 of 3 · 3D Secure 2.0 OTP Challenge'}
                {step === 'receipt' && 'Order Confirmed · Digital Receipt'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div
            className={`${
              step === 'receipt'
                ? 'lg:col-span-12 p-6 lg:p-8'
                : 'lg:col-span-7 p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-slate-200'
            }`}
          >
            {error && (
              <div
                role="alert"
                className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
              >
                {error}
              </div>
            )}

            {step === 'shipping' && (
              <form onSubmit={handleContinueToPayment} className="space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">Contact &amp; Shipping</h3>
                  <button
                    type="button"
                    onClick={fillDemoAddress}
                    className="text-xs font-medium text-blue-700 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    Fill Demo Details
                  </button>
                </div>

                {defaultAddress && (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-900">
                        Saved Default Address
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setAddress(defaultAddress);
                            setUsingDefaultAddress(true);
                            setDefaultChoice('no');
                            setAskDefaultPrompt(false);
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            usingDefaultAddress
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          Use Default
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddress({
                              ...EMPTY_ADDRESS,
                              fullName: currentUser?.fullName || '',
                              email: currentUser?.email || '',
                            });
                            setUsingDefaultAddress(false);
                            setDefaultChoice(null);
                            setAskDefaultPrompt(false);
                          }}
                          className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            !usingDefaultAddress
                              ? 'border-slate-900 bg-slate-900 text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          + New Address
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {defaultAddress.fullName} &middot; {defaultAddress.street},{' '}
                      {defaultAddress.city} {defaultAddress.state} {defaultAddress.postalCode} (
                      {defaultAddress.phone})
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={address.fullName}
                      onChange={(e) => handleAddressFieldChange({fullName: e.target.value})}
                      placeholder="Arjun Reddy"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={address.email}
                      onChange={(e) => handleAddressFieldChange({email: e.target.value})}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={address.phone}
                      onChange={(e) => handleAddressFieldChange({phone: e.target.value})}
                      placeholder="+91 98490 12345"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      required
                      value={address.street}
                      onChange={(e) => handleAddressFieldChange({street: e.target.value})}
                      placeholder="14 Jubilee Hills Road No. 36"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">City</label>
                    <input
                      type="text"
                      required
                      value={address.city}
                      onChange={(e) => handleAddressFieldChange({city: e.target.value})}
                      placeholder="Hyderabad"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">State</label>
                      <input
                        type="text"
                        value={address.state}
                        onChange={(e) => handleAddressFieldChange({state: e.target.value})}
                        placeholder="TS"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        required
                        value={address.postalCode}
                        onChange={(e) => handleAddressFieldChange({postalCode: e.target.value})}
                        placeholder="500033"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                      />
                    </div>
                  </div>
                </div>

                {!usingDefaultAddress && (
                  <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/90 space-y-2.5">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Would you like to add this as your default delivery address?
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Your default address fills automatically on future orders.
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultChoice('yes');
                          setAskDefaultPrompt(false);
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          defaultChoice === 'yes'
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        Yes, Set as Default
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultChoice('no');
                          setAskDefaultPrompt(false);
                        }}
                        className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                          defaultChoice === 'no'
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        No, Just This Order
                      </button>
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-slate-200">
                  <h4 className="text-xs font-semibold text-slate-900 mb-3">Delivery Courier</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setShippingMethod('standard')}
                      className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        shippingMethod === 'standard'
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium text-slate-900">
                        <span>Standard Insured</span>
                        <span className="font-mono tabular-nums">
                          {previewSubtotal >= 150000 ? 'Free' : formatCurrency(9900, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">3–5 business days</p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setShippingMethod('express')}
                      className={`p-3.5 rounded-lg border text-left transition-colors cursor-pointer ${
                        shippingMethod === 'express'
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-medium text-slate-900">
                        <span>Express Air Courier</span>
                        <span className="font-mono tabular-nums">
                          {formatCurrency(19900, currency)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">1–2 business days</p>
                    </button>
                  </div>
                </div>

                {askDefaultPrompt ? (
                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 space-y-3">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Add this as your default delivery address?
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Choose whether to save{' '}
                        <span className="font-medium text-slate-900">{address.street}</span> for
                        faster checkout next time.
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultChoice('yes');
                          proceedToPaymentStep(true);
                        }}
                        className="py-2.5 px-3 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        Yes, Save as Default &amp; Continue
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDefaultChoice('no');
                          proceedToPaymentStep(false);
                        }}
                        className="py-2.5 px-3 bg-white border border-slate-200 text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                      >
                        No, Just This Order &amp; Continue
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full py-3 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Continue to Payment Gateway
                  </button>
                )}
              </form>
            )}

            {step === 'payment' && session && (
              <form onSubmit={handleAuthorizePayment} className="space-y-5">
                <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-200">
                  <span>
                    Session <span className="font-mono text-slate-700">{session.sessionId}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('shipping')}
                    className="text-blue-700 hover:underline font-medium cursor-pointer"
                  >
                    Edit Address
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('card');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === 'card'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('upi');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === 'upi'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>UPI Pay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('cod');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      paymentMethod === 'cod'
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>Pay on Delivery</span>
                  </button>
                </div>

                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-700">
                        Card Input (3DS2 Simulated Gateway)
                      </span>
                      <button
                        type="button"
                        onClick={fillDemoCard}
                        className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                      >
                        Use Test Visa Card
                      </button>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Name on Card
                      </label>
                      <input
                        type="text"
                        required
                        value={cardholderName}
                        onChange={(e) => setCardholderName(e.target.value)}
                        placeholder="Arjun Reddy"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-medium text-slate-700">
                          Card Number
                        </label>
                        {rawDigits.length > 0 && (
                          <span
                            className={`text-xs font-mono ${
                              cardLuhnValid ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {detectedBrand} {cardLuhnValid ? '· Luhn Verified' : ''}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Expiry (MM/YY)
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) =>
                            setCardExpiry(e.target.value.replace(/[^\d/]/g, ''))
                          }
                          placeholder="12/28"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 mb-1">
                          Security Code (CVV)
                        </label>
                        <input
                          type="password"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          placeholder="•••"
                          className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-medium text-slate-700">
                          UPI Virtual Payment Address (VPA)
                        </label>
                        <button
                          type="button"
                          onClick={() => setUpiId('arjun@okaxis')}
                          className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                        >
                          Use Demo UPI ID
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="name@okbank"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                      />
                    </div>
                    <p className="text-xs text-slate-500">
                      Instant settlement via UPI payment gateway demo. Zero extra fees.
                    </p>
                  </div>
                )}

                {paymentMethod === 'cod' && (
                  <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs text-slate-700">
                    <p className="font-medium text-slate-900">Cash or Card Terminal on Delivery</p>
                    <p>
                      Pay{' '}
                      <span className="font-mono font-medium">
                        {formatCurrency(session.amounts.totalCents, currency)}
                      </span>{' '}
                      directly to the courier upon delivery at{' '}
                      <span className="font-medium">
                        {address.street}, {address.city}
                      </span>
                      .
                    </p>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>
                    {paymentMethod === 'cod'
                      ? `Confirm Order (${formatCurrency(session.amounts.totalCents, currency)})`
                      : `Authorize ${formatCurrency(session.amounts.totalCents, currency)}`}
                  </span>
                </button>
              </form>
            )}

            {step === 'challenge' && session && cardSummary && (
              <form onSubmit={handleConfirm3ds} className="space-y-5">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <KeyRound className="w-4 h-4 text-blue-700" />
                    <span>3D Secure 2.0 Bank Authentication</span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Confirm your {cardSummary.brand} card ending in{' '}
                    <span className="font-mono font-medium">{cardSummary.last4}</span> for{' '}
                    <span className="font-mono font-medium">
                      {formatCurrency(session.amounts.totalCents, currency)}
                    </span>
                    .
                  </p>
                  <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-200">
                    <span className="text-slate-600">
                      Demo Sandbox OTP:{' '}
                      <span className="font-mono font-semibold text-slate-900">{demoOtp}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setOtpInput(demoOtp)}
                      className="text-blue-700 font-medium hover:underline cursor-pointer"
                    >
                      Autofill Code
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="Enter 6-digit OTP"
                    className="w-full px-3 py-2.5 text-base tracking-[0.25em] text-center border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700 font-mono"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setStep('payment');
                      setError(null);
                    }}
                    className="px-4 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={otpInput.length !== 6}
                    className="flex-1 py-2.5 px-4 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:bg-slate-400 transition-colors cursor-pointer"
                  >
                    Verify &amp; Complete Payment
                  </button>
                </div>
              </form>
            )}

            {step === 'receipt' && receipt && (
              <div className="max-w-3xl mx-auto space-y-6">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">
                      Order {receipt.orderId} Confirmed
                    </h3>
                    <p className="text-xs text-slate-600 mt-1">
                      Preparing shipment to {receipt.shippingAddress.city},{' '}
                      {receipt.shippingAddress.postalCode}. View your receipt or track live
                      delivery anytime under Orders.
                    </p>
                  </div>
                </div>

                <OrderReceiptCard order={receipt} currency={currency} showPrintButton />

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full sm:w-auto px-8 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              </div>
            )}
          </div>

          {step !== 'receipt' && (
            <div className="lg:col-span-5 p-6 lg:p-8 bg-slate-50">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
              Order Summary
            </h3>

            <div className="space-y-3 divide-y divide-slate-200">
              {(receipt?.items ?? session?.items ?? resolvedLineItems).map((line, idx) => (
                <div
                  key={`${line.productId}-${line.variantId}-${idx}`}
                  className="pt-3 first:pt-0 flex items-center gap-3"
                >
                  <div className="w-12 h-12 rounded-md overflow-hidden bg-white border border-slate-200 shrink-0">
                    <img
                      src={line.imageUrl}
                      alt={line.productName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-900 truncate">
                      {line.productName}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {line.variantName} &middot; Qty {line.quantity}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-900 tabular-nums">
                    {formatCurrency(line.lineTotalCents, currency)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(
                    receipt?.amounts.subtotalCents ??
                      session?.amounts.subtotalCents ??
                      previewSubtotal,
                    currency,
                  )}
                </span>
              </div>

              {(receipt?.amounts.discountCents ??
                session?.amounts.discountCents ??
                previewPromo.discountCents) > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>
                    Promo ({receipt?.amounts.promoCode ?? session?.amounts.promoCode ?? previewPromo.code})
                  </span>
                  <span className="font-mono tabular-nums">
                    -
                    {formatCurrency(
                      receipt?.amounts.discountCents ??
                        session?.amounts.discountCents ??
                        previewPromo.discountCents,
                      currency,
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {(receipt?.amounts.shippingCents ??
                    session?.amounts.shippingCents ??
                    previewShippingCents) === 0
                    ? 'Free'
                    : formatCurrency(
                        receipt?.amounts.shippingCents ??
                          session?.amounts.shippingCents ??
                          previewShippingCents,
                        currency,
                      )}
                </span>
              </div>

              <div className="flex justify-between text-slate-600">
                <span>Estimated Tax (3%)</span>
                <span className="font-mono tabular-nums text-slate-900">
                  {formatCurrency(
                    receipt?.amounts.taxCents ?? session?.amounts.taxCents ?? previewTaxCents,
                    currency,
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline text-sm font-semibold text-slate-900">
                <span>Total</span>
                <span className="font-mono text-base tabular-nums">
                  {formatCurrency(
                    receipt?.amounts.totalCents ??
                      session?.amounts.totalCents ??
                      previewTotalCents,
                    currency,
                  )}
                </span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
              <span>Frontend Sandbox Gateway · Luhn, 3DS2 OTP, UPI &amp; COD simulation</span>
            </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
