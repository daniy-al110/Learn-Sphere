import { useState } from "react";
import { Icon } from "@/components/layout/icons";
import { toast } from "@/lib/toast-store";
import { API_BASE_URL } from "@/lib/config";

interface PaymentModalProps {
  challan: any;
  onClose: () => void;
  onSuccess: () => void;
}

export function PaymentModal({ challan, onClose, onSuccess }: PaymentModalProps) {
  const [processing, setProcessing] = useState(false);
  const pd = challan.payment_details || null;
  const hasWorkspacePaymentDetails = Boolean(pd && (pd.bank_name || pd.account_number || pd.account_title));
  const [payMode, setPayMode] = useState<"reference" | "card">(hasWorkspacePaymentDetails ? "reference" : "card");
  const [txRef, setTxRef] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState(challan.student_name || "");

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (payMode === "reference") {
      if (!txRef.trim()) {
        toast.warning("Please enter your transaction / reference ID.");
        return;
      }
    } else if (!cardNumber || !expiry || !cvc || !name) {
      toast.warning("Please fill in all card details.");
      return;
    }

    setProcessing(true);

    // Simulate payment gateway processing delay
    await new Promise(resolve => setTimeout(resolve, 1200));

    try {
      const res = await fetch(`${API_BASE_URL}/api/student/fee-challans/${challan.challan_id}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: challan.total_amount || challan.amount,
          card_last4: payMode === "card" ? cardNumber.slice(-4) : txRef.trim().slice(-4),
          payment_method: payMode === "reference" ? (pd?.payment_method || "Bank Transfer") : "Card",
          transaction_ref: payMode === "reference" ? txRef.trim() : undefined,
        })
      });

      const data = await res.json();
      if (data.success) {
        toast.success("Payment processed successfully!");
        onSuccess();
      } else {
        toast.error(data.error || "Payment failed");
      }
    } catch (err) {
      toast.error("Network error during payment");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="bg-gray-900 p-6 text-white text-center">
          <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="credit-card" className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold">{challan.organization_name || "Academy Payment"}</h2>
          <p className="text-gray-400 mt-1">Challan #{challan.challan_number}</p>
        </div>

        <form onSubmit={handlePay} className="p-6 space-y-5">
          <div className="text-center mb-4">
            <p className="text-gray-500 text-sm font-medium">Amount to Pay</p>
            <p className="text-4xl font-black text-gray-900">Rs {challan.total_amount || challan.amount}</p>
          </div>

          {hasWorkspacePaymentDetails ? (
            <div className="rounded-xl border border-teal-200 bg-teal-50 p-3.5 text-xs text-gray-700 space-y-1">
              <p className="font-bold text-teal-800 uppercase">{pd.payment_method || "Bank / Wallet Transfer"}</p>
              {pd.bank_name ? <p><span className="font-semibold">Bank / Service:</span> {pd.bank_name}</p> : null}
              {pd.account_title ? <p><span className="font-semibold">Account Title:</span> {pd.account_title}</p> : null}
              {pd.account_number ? <p><span className="font-semibold">Account / Number:</span> {pd.account_number}</p> : null}
              {pd.payment_instructions ? <p className="text-gray-600 pt-1">{pd.payment_instructions}</p> : null}
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-2 rounded-xl bg-gray-100 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPayMode("reference")}
              className={`rounded-lg py-2 transition ${payMode === "reference" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}
            >
              {pd?.payment_method || "Transfer / Reference"}
            </button>
            <button
              type="button"
              onClick={() => setPayMode("card")}
              className={`rounded-lg py-2 transition ${payMode === "card" ? "bg-white text-gray-900 shadow-sm" : "text-gray-600"}`}
            >
              Card Payment
            </button>
          </div>

          {payMode === "reference" ? (
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Transaction / Reference ID</label>
              <input
                type="text"
                value={txRef}
                onChange={e => setTxRef(e.target.value)}
                placeholder="e.g. TXN-984512 or receipt number"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
              />
            </div>
          ) : (
            <>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Cardholder Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              placeholder="John Doe"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Card Number</label>
            <div className="relative">
              <input 
                type="text" 
                maxLength={19}
                value={cardNumber}
                onChange={e => {
                  const val = e.target.value.replace(/\D/g, '');
                  const formatted = val.replace(/(\d{4})/g, '$1 ').trim();
                  setCardNumber(formatted);
                }}
                placeholder="0000 0000 0000 0000"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent transition-all font-mono"
              />
              <Icon name="credit-card" className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry Date</label>
              <input 
                type="text" 
                maxLength={5}
                value={expiry}
                onChange={e => {
                  let val = e.target.value.replace(/\D/g, '');
                  if (val.length > 2) val = val.slice(0,2) + '/' + val.slice(2);
                  setExpiry(val);
                }}
                placeholder="MM/YY"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent transition-all font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">CVC</label>
              <input 
                type="text" 
                maxLength={4}
                value={cvc}
                onChange={e => setCvc(e.target.value.replace(/\D/g, ''))}
                placeholder="123"
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-accent focus:border-transparent transition-all font-mono"
              />
            </div>
          </div>
            </>
          )}

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              disabled={processing}
              className="flex-1 py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={processing}
              className="flex-1 py-3 px-4 bg-accent hover:bg-accent-hover text-white font-bold rounded-xl transition-all shadow-lg shadow-accent/30 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {processing ? (
                <>
                  <Icon name="loader" className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Icon name="lock" className="w-5 h-5" />
                  Pay Now
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
