import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../services/api';
import { AiWorkshopRegistration } from '../types';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Laptop,
  Megaphone,
  Cog,
  Rocket,
  Phone,
  CheckCircle2,
  Lock,
  ArrowRight,
  Printer,
  Copy,
  Check,
  Building2,
  User,
  Briefcase,
  Hash,
  AlertCircle,
} from 'lucide-react';

interface AiWorkshopLandingPageProps {
  onGoToAdmin: () => void;
}

const FEE_PER_PERSON = 777;

export const AiWorkshopLandingPage: React.FC<AiWorkshopLandingPageProps> = () => {
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    companyName: '',
    role: 'Manager',
    attendeeCount: 1,
    notes: '',
  });

  const [activeReg, setActiveReg] = useState<AiWorkshopRegistration | null>(null);
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const totalAmount = Math.max(1, Number(formData.attendeeCount) || 1) * FEE_PER_PERSON;

  const loadRazorpaySDK = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof (window as any).Razorpay !== 'undefined') {
        resolve(true);
        return;
      }
      const existing = document.querySelector('script[src*="checkout.razorpay.com"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(true));
        existing.addEventListener('error', () => resolve(false));
        setTimeout(() => resolve(typeof (window as any).Razorpay !== 'undefined'), 1500);
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.head.appendChild(script);
      setTimeout(() => resolve(typeof (window as any).Razorpay !== 'undefined'), 4000);
    });
  };

  useEffect(() => {
    loadRazorpaySDK();
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanMobile = formData.mobile.replace(/\D/g, '');
    if (!formData.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanMobile.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!formData.companyName.trim()) {
      setError('Please enter your company name.');
      return;
    }
    if (!formData.role.trim()) {
      setError('Please select or enter your role.');
      return;
    }
    if (formData.attendeeCount < 1) {
      setError('Number of attendees must be at least 1.');
      return;
    }

    try {
      setLoading(true);
      const created = await api.registerAiWorkshop({
        ...formData,
        attendeeCount: Number(formData.attendeeCount) || 1,
      });
      setActiveReg(created);
      setStep('payment');
      setTimeout(() => {
        document.getElementById('ai-payment-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Failed to save registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayWithRazorpay = async () => {
    if (!activeReg) return;
    try {
      setProcessingPayment(true);
      setError(null);

      const sdkReady = await loadRazorpaySDK();
      if (!sdkReady && typeof (window as any).Razorpay === 'undefined') {
        throw new Error(
          'Razorpay SDK could not be loaded. Please disable ad-blockers or use the Direct UPI option below.',
        );
      }

      const orderData = await api.createAiWorkshopRazorpayOrder(activeReg._id);

      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || 'INR',
        name: 'WeGrow Skill Campus & B School',
        description: `AI Tools for Business Workshop (${activeReg.attendeeCount} Seat${activeReg.attendeeCount > 1 ? 's' : ''})`,
        image: '/wegrow-logo.png',
        order_id: orderData.orderId,
        prefill: {
          name: activeReg.name,
          email: activeReg.email || undefined,
          contact: activeReg.mobile,
        },
        notes: {
          registrationId: activeReg._id,
          companyName: activeReg.companyName,
          role: activeReg.role,
          attendeeCount: String(activeReg.attendeeCount),
        },
        theme: {
          color: '#0f172a',
        },
        handler: async (response: any) => {
          try {
            setProcessingPayment(true);
            const verified = await api.verifyAiWorkshopRazorpayPayment({
              registrationId: activeReg._id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
            setActiveReg(verified);
            setStep('success');
            setTimeout(() => {
              document.getElementById('ai-success-section')?.scrollIntoView({ behavior: 'smooth' });
            }, 120);
          } catch (verifyErr: any) {
            setError(verifyErr.message || 'Payment verification failed. Contact 9344337331.');
          } finally {
            setProcessingPayment(false);
          }
        },
        modal: {
          ondismiss: () => setProcessingPayment(false),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (failRes: any) => {
        setError(`Payment failed: ${failRes.error?.description || 'Transaction declined'}`);
        setProcessingPayment(false);
      });
      rzp.open();
    } catch (err: any) {
      setError(err.message || 'Unable to launch Razorpay checkout.');
      setProcessingPayment(false);
    }
  };

  const handleCopyCode = () => {
    if (!activeReg?.registrationCode) return;
    navigator.clipboard.writeText(activeReg.registrationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const scrollToForm = () => {
    document.getElementById('ai-registration-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const learningPoints = [
    {
      icon: Laptop,
      text: 'Business-ல் தினசரி வேலைகளை AI மூலம் Simple & Fast-ஆ செய்வது.',
    },
    {
      icon: Megaphone,
      text: 'Marketing, Content (post, ad, video) & Branding-க்கு AI Tools-ஐ பயன்படுத்துவது.',
    },
    {
      icon: Cog,
      text: 'Team Productivity-ஐ அதிகரித்து, Repetitive Tasks-ஐ Automate செய்வது.',
    },
    {
      icon: Rocket,
      text: 'Real Business Use Cases-ஐ Live Demo & Hands-on Practice மூலம் கற்றுக்கொள்வது.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FBF3E8] text-slate-900 font-sans">
      {/* SIMPLE & CLEAN HERO SECTION */}
      <section className="bg-[#F3E1C8] text-slate-900 py-10 px-4 no-print border-b border-[#E5CCA8]">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Clean & Concise Details (No Repeated Boxes) */}
          <div className="lg:col-span-7 space-y-4">
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-slate-900">
              AI Tools for Business
              <span className="block text-lg sm:text-xl font-bold text-slate-700 mt-1">
                Hands-on Workshop • For Managers &amp; Team Leaders
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed max-w-xl">
              AI tools-ஐ use பண்ணி, உங்கள் Business-ஐ சிம்பிளாக, வேகமாக, மேலும் Efficient-ஆ இயக்க கற்றுக்கொள்ளுங்கள்!
            </p>

            {/* Single Clean Date / Time / Venue Line */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-slate-800 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-900" /> Dec 9, 2026
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-900" /> 4:00 PM – 7:00 PM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-slate-900" /> Ayappan Kovil Opp, Sivakasi
              </span>
            </div>

            <div className="pt-2">
              <button
                onClick={scrollToForm}
                className="px-7 py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-black text-sm sm:text-base rounded-2xl shadow-md transition inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Register Now • ₹{FEE_PER_PERSON}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right: Robot Working on System Illustration */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-[#FBF3E8] p-2 rounded-3xl shadow-xl border border-[#E5CCA8] max-w-sm w-full">
              <img
                src="/ai-robot-hero.jpg"
                alt="AI Assistant Robot Working on Computer System"
                className="w-full h-auto rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHAT YOU'LL LEARN (Simple 4-Card Grid) */}
      <section className="max-w-6xl mx-auto px-4 py-10 no-print">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 text-center mb-6">
          What You&apos;ll Learn
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {learningPoints.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-[#E5CCA8] shadow-xs flex flex-col gap-3"
              >
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-xs font-bold text-slate-900 leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* REGISTRATION, PAYMENT & CODE GENERATION CONTAINER */}
      <section id="ai-registration-form" className="max-w-3xl mx-auto px-4 pb-16 scroll-mt-20">
        <div className="bg-white rounded-3xl shadow-lg border border-[#E5CCA8] overflow-hidden">
          {/* Card Header */}
          <div className="bg-slate-900 text-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300 bg-white/10 px-2.5 py-0.5 rounded-full inline-block mb-1">
                {step === 'form'
                  ? 'Step 1 of 3 • Details'
                  : step === 'payment'
                  ? 'Step 2 of 3 • Payment'
                  : 'Step 3 of 3 • Entry Pass'}
              </span>
              <h2 className="text-xl font-black">Workshop Registration</h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Total</span>
              <span className="text-2xl font-black text-white font-mono">
                ₹{(activeReg ? activeReg.totalAmount : totalAmount).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-4 mx-6 sm:mx-8 mt-6 bg-red-50 border-l-4 border-red-600 text-red-800 text-xs font-semibold rounded-r-lg flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                className="text-red-600 hover:text-red-800 font-bold text-xs uppercase underline shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* STEP 1: FORM */}
          {step === 'form' && (
            <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Your full name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Mobile Number <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      placeholder="10-digit WhatsApp / Mobile no"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Company Name <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Company / Business name"
                      value={formData.companyName}
                      onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Role / Designation <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <select
                      value={formData.role}
                      onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium bg-white focus:ring-2 focus:ring-slate-900 outline-none"
                    >
                      <option value="Manager">Manager</option>
                      <option value="Team Leader">Team Leader</option>
                      <option value="Business Owner / Founder">Business Owner / Founder</option>
                      <option value="Operations / HR Lead">Operations / HR Lead</option>
                      <option value="Marketing / Sales Lead">Marketing / Sales Lead</option>
                      <option value="Executive / Other">Executive / Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Number of Count (Seats) <span className="text-red-600">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Hash className="w-4 h-4 text-slate-400 absolute left-3" />
                    <input
                      type="number"
                      min={1}
                      max={50}
                      required
                      value={formData.attendeeCount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          attendeeCount: Math.max(1, parseInt(e.target.value || '1', 10)),
                        })
                      }
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold font-mono focus:ring-2 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-slate-900 outline-none"
                  />
                </div>
              </div>

              {/* Fee Breakdown Banner */}
              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="text-xs">
                  <span className="font-bold text-slate-900 block">
                    Workshop Registration Fee: ₹{FEE_PER_PERSON} × {formData.attendeeCount} Seat{formData.attendeeCount > 1 ? 's' : ''}
                  </span>
                  <span className="text-slate-600 text-[11px]">
                    After payment, your unique entry code (<strong className="font-mono">WG_AI_001</strong>) will be generated automatically.
                  </span>
                </div>
                <div className="font-mono text-xl font-black text-slate-900 shrink-0">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span>Saving Registration...</span>
                ) : (
                  <>
                    <span>Proceed to Payment Gateway (₹{totalAmount.toLocaleString('en-IN')})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* STEP 2: PAYMENT GATEWAY */}
          {step === 'payment' && activeReg && (
            <div id="ai-payment-section" className="p-6 sm:p-8 space-y-6">
              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    Attendee Summary
                  </span>
                  <div className="font-bold text-base text-slate-900">
                    {activeReg.name} • {activeReg.role}
                  </div>
                  <div className="text-xs text-slate-600">
                    {activeReg.companyName} | Mobile: {activeReg.mobile} | Count: {activeReg.attendeeCount}
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Payable Amount</span>
                  <div className="text-2xl font-black text-slate-900 font-mono">
                    ₹{activeReg.totalAmount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Razorpay Gateway Only */}
              <div className="bg-slate-900 text-white rounded-2xl p-6 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
                  <div>
                    <span className="bg-white/15 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                      Razorpay • 256-Bit SSL Secured
                    </span>
                    <h3 className="text-lg font-extrabold mt-1.5">
                      Pay ₹{(activeReg.attendeeCount * FEE_PER_PERSON).toLocaleString('en-IN')} via Razorpay
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      UPI (GPay, PhonePe, Paytm), Cards &amp; Netbanking • Entry code (WG_AI_001...) generated immediately.
                    </p>
                  </div>
                  <div className="text-2xl font-black text-white font-mono">
                    ₹{(activeReg.attendeeCount * FEE_PER_PERSON).toLocaleString('en-IN')}.00
                  </div>
                </div>

                <button
                  type="button"
                  disabled={processingPayment}
                  onClick={handlePayWithRazorpay}
                  className="w-full py-4 bg-white hover:bg-slate-100 text-slate-900 font-extrabold text-sm rounded-xl shadow flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
                >
                  {processingPayment ? (
                    <span>Processing Payment...</span>
                  ) : (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pay ₹{(activeReg.attendeeCount * FEE_PER_PERSON).toLocaleString('en-IN')} with Razorpay</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setStep('form')}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100"
              >
                ← Edit Registration Details
              </button>
            </div>
          )}

          {/* STEP 3: PAYMENT SUCCESS & WG_AI_001 CODE */}
          {step === 'success' && activeReg && (
            <div id="ai-success-section" className="p-6 sm:p-8 space-y-6">
              <div className="bg-slate-100 border border-slate-200 rounded-2xl p-6 text-center">
                <div className="w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">
                  Payment Successful! Seat Confirmed
                </h3>
                <p className="text-xs text-slate-600 mt-1">
                  Your WeGrow AI Tools for Business Workshop registration is confirmed.
                </p>

                {/* Auto-generated WG_AI_001 Code Box */}
                <div className="mt-5 inline-flex flex-col items-center bg-slate-900 text-white px-8 py-4 rounded-2xl shadow-md">
                  <span className="text-[10px] uppercase tracking-widest text-slate-300 font-bold">
                    Your Workshop Entry Code
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl sm:text-4xl font-black font-mono tracking-wider text-white">
                      {activeReg.registrationCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition no-print"
                      title="Copy Workshop Code"
                    >
                      {copiedCode ? (
                        <Check className="w-4 h-4 text-white" />
                      ) : (
                        <Copy className="w-4 h-4 text-slate-200" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Printable Digital Pass */}
              <div className="bg-white border-2 border-slate-300 rounded-3xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <img src="/wegrow-logo.png" alt="WeGrow" className="h-11 object-contain" />
                    <div>
                      <h4 className="font-black text-slate-900 text-base">
                        AI Tools for Business Workshop
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        Dec 9, 2026 • 4:00 PM – 7:00 PM • Sivakasi Campus
                      </p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                    <QRCodeSVG
                      value={`${activeReg.registrationCode}|${activeReg.name}|${activeReg.companyName}|${activeReg.attendeeCount}`}
                      size={76}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block font-semibold">Entry Code:</span>
                    <span className="font-black font-mono text-slate-900 text-sm">
                      {activeReg.registrationCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Attendee Name:</span>
                    <span className="font-extrabold text-slate-900">{activeReg.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Mobile:</span>
                    <span className="font-bold font-mono text-slate-800">{activeReg.mobile}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Company Name:</span>
                    <span className="font-bold text-slate-800">{activeReg.companyName}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Role:</span>
                    <span className="font-bold text-slate-800">{activeReg.role}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Seats Count:</span>
                    <span className="font-black text-slate-900">{activeReg.attendeeCount} Person(s)</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Amount Paid:</span>
                    <span className="font-black text-slate-900 font-mono">
                      ₹{activeReg.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Payment Method:</span>
                    <span className="font-bold text-slate-800">{activeReg.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Transaction Ref:</span>
                    <span className="font-mono text-[11px] text-slate-700 break-all">
                      {activeReg.transactionId}
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
                  <span>Venue: WeGrow Skill Campus, Ayappan Kovil Opp, Sivakasi</span>
                  <span>Helpline: <strong>9344337331</strong></span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save Entry Pass</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('form');
                    setActiveReg(null);
                    setFormData({
                      name: '',
                      mobile: '',
                      email: '',
                      companyName: '',
                      role: 'Manager',
                      attendeeCount: 1,
                      notes: '',
                    });
                  }}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 cursor-pointer"
                >
                  + Register Another Attendee
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default AiWorkshopLandingPage;
