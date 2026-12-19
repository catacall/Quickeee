"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Banknote,
  Building2,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Plus,
  Smartphone,
} from "lucide-react";
import { COUPONS } from "@/data/coupons";
import { useCartStore } from "@/store/usecartStore";
import { calculatePricing } from "@/lib/pricing";
import { formatINR } from "@/lib/format";
import {
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  isValidCardForm,
  isValidExpiry,
  isValidUpiId,
} from "@/lib/validators";
import PriceBreakdown from "@/components/PriceBreakdown";

interface Address {
  id: string;
  label: string;
  name: string;
  line: string;
  city: string;
  pincode: string;
  phone: string;
}

type PaymentMethod = "upi" | "card" | "netbanking" | "cod";

const INITIAL_ADDRESSES: Address[] = [
  {
    id: "addr-1",
    label: "Home",
    name: "Anas Sayyed",
    line: "402, Palm Grove Residency, Ghodbunder Road",
    city: "Thane, Maharashtra",
    pincode: "400607",
    phone: "+91 98765 43210",
  },
  {
    id: "addr-2",
    label: "Work",
    name: "Anas Sayyed",
    line: "Floor 3, Orion Business Park, Wagle Estate",
    city: "Thane, Maharashtra",
    pincode: "400604",
    phone: "+91 98765 43210",
  },
];

const UPI_APPS = ["Google Pay", "PhonePe", "Paytm"] as const;
const QUICK_BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
];
const ALL_BANKS = [
  ...QUICK_BANKS,
  "Kotak Mahindra Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "IndusInd Bank",
  "YES Bank",
  "IDFC FIRST Bank",
];

export default function CheckoutPage() {
  const router = useRouter();
  const items = useCartStore(s => s.items);
  const appliedCouponCode = useCartStore(s => s.appliedCouponCode);
  const hasHydrated = useCartStore(s => s._hasHydrated);
  const setLastOrder = useCartStore(s => s.setLastOrder);

  // Address state (mocked)
  const [addresses, setAddresses] = useState<Address[]>(INITIAL_ADDRESSES);
  const [selectedAddressId, setSelectedAddressId] = useState(
    INITIAL_ADDRESSES[0].id,
  );
  const [showAddressList, setShowAddressList] = useState(false);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [newAddr, setNewAddr] = useState({
    label: "Home",
    name: "",
    line: "",
    city: "",
    pincode: "",
    phone: "",
  });

  // Payment method state
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upiMode, setUpiMode] = useState<"app" | "id">("id");
  const [selectedUpiApp, setSelectedUpiApp] = useState<string>("Google Pay");
  const [upiId, setUpiId] = useState("");

  const [card, setCard] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [selectedBank, setSelectedBank] = useState("");

  // Processing & mock failure state
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  const appliedCoupon = useMemo(
    () =>
      COUPONS.find(c => c.code === appliedCouponCode && !c.isExpired) ?? null,
    [appliedCouponCode],
  );

  const pricing = useMemo(
    () => calculatePricing(items, appliedCoupon),
    [items, appliedCoupon],
  );

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items],
  );

  const cardNetwork = detectCardNetwork(card.number);
  const activeAddress =
    addresses.find(a => a.id === selectedAddressId) ?? addresses[0];

  // Determine whether chosen payment method is valid
  const isPaymentValid = useMemo(() => {
    if (items.length === 0) return false;
    if (method === "upi") {
      return upiMode === "app" ? Boolean(selectedUpiApp) : isValidUpiId(upiId);
    }
    if (method === "card") {
      return isValidCardForm(card);
    }
    if (method === "netbanking") {
      return Boolean(selectedBank);
    }
    if (method === "cod") {
      return pricing.isCodAllowed;
    }
    return false;
  }, [
    items.length,
    method,
    upiMode,
    selectedUpiApp,
    upiId,
    card,
    selectedBank,
    pricing.isCodAllowed,
  ]);

  const getPaymentMethodLabel = () => {
    if (method === "upi") {
      return upiMode === "app"
        ? `UPI (${selectedUpiApp})`
        : `UPI (${upiId.trim()})`;
    }
    if (method === "card") {
      const last4 = card.number.replace(/\D/g, "").slice(-4);
      return `${cardNetwork ?? "Card"} ending in ${last4}`;
    }
    if (method === "netbanking") {
      return `Net Banking (${selectedBank})`;
    }
    return "Cash on Delivery";
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.name.trim() || !newAddr.line.trim() || !newAddr.pincode.trim())
      return;
    const created: Address = {
      id: `addr-${Date.now()}`,
      label: newAddr.label || "Other",
      name: newAddr.name.trim(),
      line: newAddr.line.trim(),
      city: newAddr.city.trim() || "Thane, Maharashtra",
      pincode: newAddr.pincode.trim(),
      phone: newAddr.phone.trim() || "+91 98765 00000",
    };
    setAddresses(prev => [created, ...prev]);
    setSelectedAddressId(created.id);
    setShowNewAddressForm(false);
    setShowAddressList(false);
    setNewAddr({
      label: "Home",
      name: "",
      line: "",
      city: "",
      pincode: "",
      phone: "",
    });
  };

  const handlePay = () => {
    if (isProcessing || !isPaymentValid) return;
    setPaymentError(null);
    setIsProcessing(true);

    setTimeout(() => {
      // Optional mock failure path for reviewers
      if (
        method === "upi" &&
        upiMode === "id" &&
        upiId.trim().toLowerCase() === "fail@upi"
      ) {
        setIsProcessing(false);
        setPaymentError(
          "Mock payment declined by bank for fail@upi. Please try another UPI ID or payment method.",
        );
        return;
      }

      const estDate = new Date();
      estDate.setDate(estDate.getDate() + 4);

      const orderId = `QKE-${Math.floor(100000 + Math.random() * 900000)}`;
      setLastOrder({
        orderId,
        amountPaid: pricing.amountPayable,
        paymentMethod: getPaymentMethodLabel(),
        timestamp: new Date().toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        items: [...items],
        estDelivery: estDate.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        }),
      });

      router.push("/success");
    }, 1300);
  };

  if (!hasHydrated) {
    return (
      <div
        className="space-y-4 py-8"
        role="status"
        aria-label="Loading checkout"
      >
        <div className="h-32 animate-pulse rounded-2xl bg-neutral-200/80" />
        <div className="h-64 animate-pulse rounded-2xl bg-neutral-200/80" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-md rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
        <h1 className="font-display text-2xl font-bold text-neutral-950">
          Nothing to check out yet
        </h1>
        <p className="mt-2 text-sm text-neutral-600">
          Add an item to your bag before heading to payment.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center rounded-xl bg-neutral-950 px-6 text-sm font-semibold text-white hover:bg-neutral-800"
        >
          Back to store
        </Link>
      </section>
    );
  }

  return (
    <section className="pb-20 lg:pb-0">
      <div className="mb-5 flex items-center gap-2 text-xs font-semibold text-emerald-700">
        <Lock className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Mocked secure checkout — do not enter real card details</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Address + Payment Methods */}
        <div className="space-y-5 lg:col-span-7 xl:col-span-8">
          {/* 1. Delivery Address */}
          <div className="rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF8F5] text-[#E05A2B]">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-display text-base font-bold text-neutral-950">
                      Delivery Address
                    </h2>
                    <span className="rounded-md bg-neutral-100 px-2 py-0.5 text-[11px] font-bold uppercase text-neutral-600">
                      {activeAddress.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold text-neutral-900">
                    {activeAddress.name}
                  </p>
                  <p className="text-sm text-neutral-600">
                    {activeAddress.line}, {activeAddress.city} —{" "}
                    {activeAddress.pincode}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {activeAddress.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAddressList(prev => !prev)}
                className="shrink-0 rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-semibold text-neutral-900 transition hover:bg-neutral-50"
              >
                {showAddressList ? "Done" : "Change"}
              </button>
            </div>

            {showAddressList && (
              <div className="mt-4 space-y-3 border-t border-neutral-100 pt-4">
                {addresses.map(addr => {
                  const selected = addr.id === selectedAddressId;
                  return (
                    <label
                      key={addr.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                        selected
                          ? "border-neutral-950 bg-[#FAF8F5]"
                          : "border-neutral-200 hover:border-neutral-400"
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery-address"
                        checked={selected}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1 accent-[#E05A2B]"
                      />
                      <div className="text-xs">
                        <p className="font-bold text-neutral-950">
                          {addr.name} · {addr.label}
                        </p>
                        <p className="text-neutral-600">
                          {addr.line}, {addr.city} — {addr.pincode}
                        </p>
                      </div>
                    </label>
                  );
                })}

                {!showNewAddressForm ? (
                  <button
                    type="button"
                    onClick={() => setShowNewAddressForm(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-dashed border-neutral-400 px-3.5 text-xs font-semibold text-neutral-800 hover:border-neutral-950"
                  >
                    <Plus className="h-4 w-4" />
                    Add new address (mocked)
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddAddress}
                    className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
                  >
                    <input
                      required
                      placeholder="Full name"
                      value={newAddr.name}
                      onChange={e =>
                        setNewAddr({ ...newAddr, name: e.target.value })
                      }
                      className="h-10 rounded-lg border border-neutral-300 px-3 text-sm"
                    />
                    <input
                      placeholder="Label (Home / Work)"
                      value={newAddr.label}
                      onChange={e =>
                        setNewAddr({ ...newAddr, label: e.target.value })
                      }
                      className="h-10 rounded-lg border border-neutral-300 px-3 text-sm"
                    />
                    <input
                      required
                      placeholder="Flat / Street / Area"
                      value={newAddr.line}
                      onChange={e =>
                        setNewAddr({ ...newAddr, line: e.target.value })
                      }
                      className="h-10 rounded-lg border border-neutral-300 px-3 text-sm sm:col-span-2"
                    />
                    <input
                      placeholder="City, State"
                      value={newAddr.city}
                      onChange={e =>
                        setNewAddr({ ...newAddr, city: e.target.value })
                      }
                      className="h-10 rounded-lg border border-neutral-300 px-3 text-sm"
                    />
                    <input
                      required
                      placeholder="6-digit Pincode"
                      maxLength={6}
                      value={newAddr.pincode}
                      onChange={e =>
                        setNewAddr({
                          ...newAddr,
                          pincode: e.target.value.replace(/\D/g, ""),
                        })
                      }
                      className="h-10 rounded-lg border border-neutral-300 px-3 text-sm"
                    />
                    <div className="flex gap-2 sm:col-span-2">
                      <button
                        type="submit"
                        className="h-10 rounded-lg bg-neutral-950 px-4 text-xs font-bold text-white"
                      >
                        Save address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNewAddressForm(false)}
                        className="h-10 rounded-lg border border-neutral-300 px-4 text-xs font-semibold text-neutral-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>

          {/* 2. Payment Methods */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5">
            <h2 className="font-display text-base font-bold text-neutral-950">
              Payment Method
            </h2>

            {paymentError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{paymentError}</span>
              </div>
            )}

            {/* UPI */}
            <div
              className={`rounded-xl border p-4 transition ${
                method === "upi"
                  ? "border-neutral-950 bg-[#FAF8F5]/60"
                  : "border-neutral-200"
              }`}
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name="payment-method"
                  checked={method === "upi"}
                  onChange={() => {
                    setMethod("upi");
                    setPaymentError(null);
                  }}
                  className="accent-[#E05A2B]"
                />
                <Smartphone className="h-4 w-4 text-neutral-700" />
                <span className="text-sm font-bold text-neutral-950">UPI</span>
              </label>

              {method === "upi" && (
                <div className="mt-3 space-y-3 pl-7">
                  <div className="flex flex-wrap gap-2">
                    {UPI_APPS.map(app => {
                      const active =
                        upiMode === "app" && selectedUpiApp === app;
                      return (
                        <button
                          key={app}
                          type="button"
                          onClick={() => {
                            setUpiMode("app");
                            setSelectedUpiApp(app);
                          }}
                          className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                            active
                              ? "border-neutral-950 bg-neutral-950 text-white"
                              : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950"
                          }`}
                        >
                          {app}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => setUpiMode("id")}
                      className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                        upiMode === "id"
                          ? "border-neutral-950 bg-neutral-950 text-white"
                          : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950"
                      }`}
                    >
                      Enter UPI ID
                    </button>
                  </div>

                  {upiMode === "id" && (
                    <div>
                      <input
                        type="text"
                        value={upiId}
                        onChange={e => setUpiId(e.target.value)}
                        placeholder="name@okaxis (try fail@upi to test decline)"
                        aria-label="UPI ID"
                        className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-950 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                      />
                      {upiId && !isValidUpiId(upiId) && (
                        <p className="mt-1.5 text-xs font-medium text-red-600">
                          Enter a valid UPI ID (e.g. anas@okicici).
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Credit / Debit Card */}
            <div
              className={`rounded-xl border p-4 transition ${
                method === "card"
                  ? "border-neutral-950 bg-[#FAF8F5]/60"
                  : "border-neutral-200"
              }`}
            >
              <label className="flex cursor-pointer items-center justify-between gap-2">
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="payment-method"
                    checked={method === "card"}
                    onChange={() => {
                      setMethod("card");
                      setPaymentError(null);
                    }}
                    className="accent-[#E05A2B]"
                  />
                  <CreditCard className="h-4 w-4 text-neutral-700" />
                  <span className="text-sm font-bold text-neutral-950">
                    Credit / Debit Card
                  </span>
                </span>
                {method === "card" && cardNetwork && (
                  <span className="rounded-md bg-neutral-950 px-2 py-0.5 text-[11px] font-bold text-white">
                    {cardNetwork}
                  </span>
                )}
              </label>

              {method === "card" && (
                <div className="mt-3 grid grid-cols-2 gap-3 pl-7">
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-medium text-neutral-600">
                      Card Number
                    </label>
                    <input
                      inputMode="numeric"
                      placeholder="4532 0151 1283 0366"
                      value={card.number}
                      onChange={e =>
                        setCard({
                          ...card,
                          number: formatCardNumber(e.target.value),
                        })
                      }
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 font-mono text-sm tracking-wider focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-600">
                      Expiry (MM/YY)
                    </label>
                    <input
                      inputMode="numeric"
                      placeholder="08/28"
                      value={card.expiry}
                      onChange={e =>
                        setCard({
                          ...card,
                          expiry: formatExpiry(e.target.value),
                        })
                      }
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                    />
                    {card.expiry.length === 5 &&
                      !isValidExpiry(card.expiry) && (
                        <p className="mt-1 text-[11px] text-red-600">
                          Invalid or expired
                        </p>
                      )}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-neutral-600">
                      CVV
                    </label>
                    <input
                      inputMode="numeric"
                      type="password"
                      maxLength={3}
                      placeholder="123"
                      value={card.cvv}
                      onChange={e =>
                        setCard({
                          ...card,
                          cvv: e.target.value.replace(/\D/g, "").slice(0, 3),
                        })
                      }
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="mb-1 block text-xs font-medium text-neutral-600">
                      Name on Card
                    </label>
                    <input
                      placeholder="Anas Sayyed"
                      value={card.name}
                      onChange={e => setCard({ ...card, name: e.target.value })}
                      className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Net Banking */}
            <div
              className={`rounded-xl border p-4 transition ${
                method === "netbanking"
                  ? "border-neutral-950 bg-[#FAF8F5]/60"
                  : "border-neutral-200"
              }`}
            >
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name="payment-method"
                  checked={method === "netbanking"}
                  onChange={() => {
                    setMethod("netbanking");
                    setPaymentError(null);
                  }}
                  className="accent-[#E05A2B]"
                />
                <Building2 className="h-4 w-4 text-neutral-700" />
                <span className="text-sm font-bold text-neutral-950">
                  Net Banking
                </span>
              </label>

              {method === "netbanking" && (
                <div className="mt-3 space-y-3 pl-7">
                  <div className="flex flex-wrap gap-2">
                    {QUICK_BANKS.map(bank => (
                      <button
                        key={bank}
                        type="button"
                        onClick={() => setSelectedBank(bank)}
                        className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                          selectedBank === bank
                            ? "border-neutral-950 bg-neutral-950 text-white"
                            : "border-neutral-300 bg-white text-neutral-800 hover:border-neutral-950"
                        }`}
                      >
                        {bank.replace(" Bank", "")}
                      </button>
                    ))}
                  </div>
                  <select
                    value={selectedBank}
                    onChange={e => setSelectedBank(e.target.value)}
                    aria-label="Select bank"
                    className="h-11 w-full rounded-xl border border-neutral-300 bg-white px-3.5 text-sm text-neutral-900 focus:border-neutral-950 focus:outline-none focus:ring-2 focus:ring-[#E05A2B]/30"
                  >
                    <option value="">Choose from all banks...</option>
                    {ALL_BANKS.map(bank => (
                      <option key={bank} value={bank}>
                        {bank}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Cash on Delivery */}
            <div
              className={`rounded-xl border p-4 transition ${
                !pricing.isCodAllowed
                  ? "border-neutral-200 bg-neutral-50 opacity-70"
                  : method === "cod"
                    ? "border-neutral-950 bg-[#FAF8F5]/60"
                    : "border-neutral-200"
              }`}
            >
              <label
                className={`flex items-center gap-3 ${
                  pricing.isCodAllowed ? "cursor-pointer" : "cursor-not-allowed"
                }`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  disabled={!pricing.isCodAllowed}
                  checked={method === "cod"}
                  onChange={() => {
                    setMethod("cod");
                    setPaymentError(null);
                  }}
                  className="accent-[#E05A2B]"
                />
                <Banknote className="h-4 w-4 text-neutral-700" />
                <div>
                  <span className="text-sm font-bold text-neutral-950">
                    Cash on Delivery
                  </span>
                  {!pricing.isCodAllowed && (
                    <p className="text-xs font-medium text-amber-800">
                      Available only for orders under ₹5,000.
                    </p>
                  )}
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Sticky Desktop Summary + Pay Button */}
        <aside className="lg:col-span-5 xl:col-span-4">
          <div className="space-y-4 lg:sticky lg:top-20">
            <PriceBreakdown
              pricing={pricing}
              appliedCouponCode={appliedCoupon?.code}
              itemCount={itemCount}
            />

            <button
              type="button"
              onClick={handlePay}
              disabled={!isPaymentValid || isProcessing}
              className="hidden h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500 lg:flex"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing payment...
                </>
              ) : (
                <>Pay {formatINR(pricing.amountPayable)}</>
              )}
            </button>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Pay Bar (sits cleanly right above the sticky Footer) */}
      <div className="fixed inset-x-0 bottom-9 z-30 border-t border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium text-neutral-500">
              Amount Payable
            </p>
            <p className="font-display text-lg font-bold text-neutral-950">
              {formatINR(pricing.amountPayable)}
            </p>
          </div>
          <button
            type="button"
            onClick={handlePay}
            disabled={!isPaymentValid || isProcessing}
            className="flex h-11 min-w-160px items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-300 disabled:text-neutral-500"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>Pay {formatINR(pricing.amountPayable)}</>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
