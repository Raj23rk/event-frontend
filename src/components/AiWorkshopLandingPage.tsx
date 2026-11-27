import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../services/api';
import { AiWorkshopRegistration } from '../types';
import {
  Calendar,
  Clock,
  MapPin,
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
  Users,
  AlertCircle,
  Mail,
  ShieldCheck,
  Plus,
  Minus,
} from 'lucide-react';

interface AiWorkshopLandingPageProps {
  onGoToAdmin?: () => void;
}

const FEE_PER_PERSON = 777;

export const AiWorkshopLandingPage: React.FC<AiWorkshopLandingPageProps> = () => {
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    companyName: '',
    role: 'Business Leader', // Defaulted in state, field removed from form UI as requested
    attendeeCount: 1,
    notes: '',
  });

  const [activeReg, setActiveReg] = useState<AiWorkshopRegistration | null>(null);
  const [attendeeCountInput, setAttendeeCountInput] = useState<string>('1');
  const [loading, setLoading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleAttendeeChange = (valStr: string) => {
    setAttendeeCountInput(valStr);
    const clean = valStr.replace(/\D/g, '');
    if (clean !== '') {
      const num = Math.min(50, Math.max(1, parseInt(clean, 10)));
      setFormData((prev) => ({ ...prev, attendeeCount: num }));
    }
  };

  const handleAttendeeBlur = () => {
    const num = Math.min(50, Math.max(1, parseInt(attendeeCountInput || '1', 10)));
    setAttendeeCountInput(String(num));
    setFormData((prev) => ({ ...prev, attendeeCount: num }));
  };

  const handleAttendeePreset = (num: number) => {
    const valid = Math.min(50, Math.max(1, num));
    setFormData((prev) => ({ ...prev, attendeeCount: valid }));
    setAttendeeCountInput(String(valid));
  };

  // Live countdown timer to December 9, 2026, 4:00 PM IST (matching PDF format)
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const targetDate = new Date('2026-12-09T16:00:00+05:30').getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = Math.max(0, targetDate - now);

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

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

  const scrollToForm = () => {
    const el = document.getElementById('ai-registration-form');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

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
      setError('Please enter your company or business name.');
      return;
    }
    if (formData.attendeeCount < 1) {
      setError('Number of attendees must be at least 1.');
      return;
    }

    try {
      setLoading(true);
      const created = await api.registerAiWorkshop({
        name: formData.name.trim(),
        mobile: cleanMobile,
        email: formData.email.trim() || undefined,
        companyName: formData.companyName.trim(),
        role: formData.role || 'Business Leader',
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
          'Razorpay checkout could not be loaded. Please check your network connection or contact +919344337331.',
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
          attendeeCount: String(activeReg.attendeeCount),
        },
        theme: {
          color: '#5E1724', // Rich burgundy matching PDF theme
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
            setError(verifyErr.message || 'Payment verification failed. Contact +919344337331.');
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

  const learningPoints = [
    {
      icon: Laptop,
      title: 'Daily Business Tasks with AI',
      text: 'Business-ல் தினசரி வேலைகளை AI மூலம் Simple & Fast-ஆ செய்வது.',
    },
    {
      icon: Megaphone,
      title: 'Marketing & Content Creation',
      text: 'Marketing, Content (Post, Ad, Video) & Branding-க்கு AI Tools-ஐ பயன்படுத்துவது.',
    },
    {
      icon: Cog,
      title: 'Team Productivity & Automation',
      text: 'Team Productivity-ஐ அதிகரித்து, Repetitive Tasks-ஐ Automate செய்வது.',
    },
    {
      icon: Rocket,
      title: 'Live Demos & Practical Practice',
      text: 'Real Business Use Cases-ஐ Live Demo & Hands-on Practice மூலம் கற்றுக்கொள்வது.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FFF9F0] text-slate-900 font-sans">
      {/* 1. HERO SECTION (Exact matching PDF Page 1) */}
      <section className="bg-[#FFF9F0] pt-6 sm:pt-8 pb-12 px-4 sm:px-8 no-print">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Hero Details */}
          <div className="lg:col-span-7 space-y-4">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 bg-[#5E1724] text-white text-[11px] font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              <span>WEGROW SKILL CAMPUS &amp; B SCHOOL PRESENTS</span>
            </div>

            {/* Main Title (Rich Deep Burgundy) */}
            <h1 className="text-3xl sm:text-5xl font-black text-[#56131D] tracking-tight leading-tight">
              AI Tools for Business
              <span className="block text-2xl sm:text-3xl font-extrabold text-amber-700 mt-1">
                Workshop &amp; Hands-on Masterclass
              </span>
            </h1>

            {/* Subtitle description */}
            <p className="text-sm sm:text-base text-slate-700 font-medium leading-relaxed max-w-xl">
              AI tools-ஐ use பண்ணி, உங்கள் Business-ஐ சிம்பிளாக, வேகமாக, மேலும் Efficient-ஆ இயக்க கற்றுக்கொள்ளுங்கள்! Hands-on practical workshop for Business Owners, Managers, and Team Leaders.
            </p>

            {/* Register now button */}
            <div className="pt-2">
              <button
                onClick={scrollToForm}
                className="px-7 py-3 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm sm:text-base rounded-full shadow-lg transition transform hover:scale-105 inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Register now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Event detail pills (matching PDF) */}
            <div className="flex flex-wrap items-center gap-2.5 pt-3 text-xs sm:text-sm font-bold text-slate-800">
              <span className="inline-flex items-center gap-1.5 bg-white border border-amber-200 px-3.5 py-1.5 rounded-xl shadow-xs">
                <Calendar className="w-4 h-4 text-orange-600" />
                <span>9 December 2026</span>
              </span>

              <span className="inline-flex items-center gap-1.5 bg-white border border-amber-200 px-3.5 py-1.5 rounded-xl shadow-xs">
                <MapPin className="w-4 h-4 text-orange-600" />
                <span>WeGrow B School, Sivakasi</span>
              </span>

              <span className="inline-flex items-center gap-1.5 bg-white border border-amber-200 px-3.5 py-1.5 rounded-xl shadow-xs">
                <Clock className="w-4 h-4 text-orange-600" />
                <span>4:00 PM – 7:00 PM</span>
              </span>
            </div>
          </div>

          {/* Right: Mascot & Branding (matching PDF Page 1) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative max-w-sm w-full flex flex-col items-center">
              <div className="relative">
                <img
                  src="/wegrow-mascot.webp"
                  alt="WeGrow Mascot"
                  className="w-56 sm:w-64 h-auto object-contain drop-shadow-2xl transition-transform hover:scale-105"
                />
              </div>

              {/* Mascot Friendly Pill Tag (matching PDF) */}
              <div className="mt-2 bg-white/90 border border-amber-200 px-4 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm flex items-center gap-1.5">
                <span>WeGrow AI Workshop says hi</span>
                <span>👋</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. COUNTDOWN & REGISTRATION FORM CONTAINER (Exact matching PDF Page 1 middle) */}
      <section className="bg-[#4E131C] text-white py-14 px-4 sm:px-8 relative overflow-hidden">
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-4xl mx-auto relative z-10">
          {/* Section Heading: Workshop begins in (matching PDF) */}
          <div className="text-center max-w-xl mx-auto mb-8">
            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
              Workshop begins in
            </h2>
            <p className="text-xs sm:text-sm text-amber-200/80 font-medium mt-1.5">
              Register before the countdown runs out to reserve your spot.
            </p>

            {/* 4 Live Countdown Boxes (matching PDF) */}
            <div className="grid grid-cols-4 gap-2.5 sm:gap-4 max-w-md mx-auto mt-6">
              {[
                { label: 'DAYS', val: String(timeLeft.days).padStart(2, '0') },
                { label: 'HOURS', val: String(timeLeft.hours).padStart(2, '0') },
                { label: 'MINUTES', val: String(timeLeft.minutes).padStart(2, '0') },
                { label: 'SECONDS', val: String(timeLeft.seconds).padStart(2, '0') },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#651A25]/90 border border-amber-300/20 rounded-2xl p-3 sm:p-4 text-center shadow-lg"
                >
                  <div className="text-2xl sm:text-4xl font-black font-mono text-white tracking-wider">
                    {item.val}
                  </div>
                  <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-amber-300/80 mt-0.5">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 4. REGISTRATION FORM CARD (Centered in this section, exact match to PDF) */}
          <div
            id="ai-registration-form"
            className="max-w-xl mx-auto bg-white text-slate-900 rounded-3xl shadow-2xl p-6 sm:p-9 border border-amber-100 scroll-mt-24"
          >
            {/* Step 1: Form Details */}
            {step === 'form' && (
              <div>
                <div className="text-left mb-6 border-b border-slate-100 pb-4">
                  {/* Title changed as instructed: AI Tools for Business Workshop Registration */}
                  <h3 className="text-xl sm:text-2xl font-black text-[#56131D]">
                    AI Tools for Business Workshop Registration
                  </h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">
                    Fill in your details below to reserve your spot in the workshop.
                  </p>
                </div>

                {/* Error Banner */}
                {error && (
                  <div className="p-3.5 mb-5 bg-red-50 border-l-4 border-red-600 text-red-800 text-xs font-semibold rounded-r-xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                      <span>{error}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setError(null)}
                      className="text-red-600 hover:text-red-800 font-bold text-xs uppercase underline"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-4">
                  {/* Full Name * */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Full Name <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Your full name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-3 border border-slate-300 rounded-xl text-base sm:text-xs font-semibold bg-[#FBF8F4]/60 focus:bg-white focus:ring-2 focus:ring-[#5E1724] outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Phone Number * */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Phone Number <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        required
                        placeholder="+91 98765 43210"
                        value={formData.mobile}
                        onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-3 border border-slate-300 rounded-xl text-base sm:text-xs font-semibold bg-[#FBF8F4]/60 focus:bg-white focus:ring-2 focus:ring-[#5E1724] outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Company / Business Name * */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Company / Business Name <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        required
                        placeholder="Your company or business name"
                        value={formData.companyName}
                        onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-3 border border-slate-300 rounded-xl text-base sm:text-xs font-semibold bg-[#FBF8F4]/60 focus:bg-white focus:ring-2 focus:ring-[#5E1724] outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Number of Attendees * (Normal count format with tactile stepper, quick select pills & clean input) */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-slate-700 uppercase">
                        Number of Attendees <span className="text-red-600">*</span>
                      </label>
                      <span className="text-[11px] font-semibold text-slate-500">
                        ₹{FEE_PER_PERSON} / person
                      </span>
                    </div>

                    {/* Stepper with Minus & Plus buttons & center input */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleAttendeePreset(formData.attendeeCount - 1)}
                        disabled={formData.attendeeCount <= 1}
                        className="w-12 h-12 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 active:bg-slate-200 text-slate-800 font-black text-xl flex items-center justify-center transition disabled:opacity-30 disabled:cursor-not-allowed shadow-xs cursor-pointer shrink-0"
                        title="Decrease count"
                        aria-label="Decrease attendees"
                      >
                        <Minus className="w-5 h-5 text-slate-700" />
                      </button>

                      <div className="relative flex-1">
                        <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          required
                          value={attendeeCountInput}
                          onChange={(e) => handleAttendeeChange(e.target.value)}
                          onBlur={handleAttendeeBlur}
                          className="w-full text-center pl-10 pr-16 py-3 border border-slate-300 rounded-xl text-base sm:text-base font-black font-mono bg-[#FBF8F4]/60 focus:bg-white focus:ring-2 focus:ring-[#5E1724] outline-none transition"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500 pointer-events-none">
                          Seat{formData.attendeeCount > 1 ? 's' : ''}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAttendeePreset(formData.attendeeCount + 1)}
                        disabled={formData.attendeeCount >= 50}
                        className="w-12 h-12 rounded-xl border border-[#5E1724] bg-[#5E1724] hover:bg-[#4A111B] active:bg-[#3D0E16] text-white font-black text-xl flex items-center justify-center transition disabled:opacity-40 shadow-xs cursor-pointer shrink-0"
                        title="Increase count"
                        aria-label="Increase attendees"
                      >
                        <Plus className="w-5 h-5 text-white" />
                      </button>
                    </div>

                    {/* Quick Selection Pills (Normal 1, 2, 3, 5, 10 count format) */}
                    <div className="flex items-center gap-1.5 flex-wrap pt-2">
                      <span className="text-[11px] font-semibold text-slate-500 mr-1">Quick Select:</span>
                      {[1, 2, 3, 4, 5, 10].map((num) => (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleAttendeePreset(num)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer border ${
                            formData.attendeeCount === num
                              ? 'bg-[#5E1724] text-white border-[#5E1724] shadow-xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                          }`}
                        >
                          {num} {num === 1 ? 'Seat' : 'Seats'}
                        </button>
                      ))}
                    </div>

                    <span className="text-[11px] text-slate-500 font-medium mt-1.5 block">
                      Seats reserved for this registration
                    </span>
                  </div>

                  {/* Email Address (Optional) */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                      Email Address (Optional)
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        placeholder="you@company.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full pl-10 pr-3.5 py-3 border border-slate-300 rounded-xl text-base sm:text-xs font-semibold bg-[#FBF8F4]/60 focus:bg-white focus:ring-2 focus:ring-[#5E1724] outline-none transition"
                      />
                    </div>
                  </div>

                  {/* Fee Summary */}
                  <div className="bg-[#FFF8EE] border border-amber-200 rounded-2xl p-3.5 flex items-center justify-between text-xs font-semibold text-slate-800">
                    <div>
                      <span>Registration Fee: </span>
                      <span className="font-bold">₹{FEE_PER_PERSON} × {formData.attendeeCount} Attendee{formData.attendeeCount > 1 ? 's' : ''}</span>
                    </div>
                    <div className="text-base sm:text-lg font-black text-[#56131D] font-mono">
                      ₹{totalAmount.toLocaleString('en-IN')}
                    </div>
                  </div>

                  {/* Submit Button (matching PDF) */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-700 hover:from-orange-700 hover:to-amber-700 text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-lg transition transform hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? (
                      <span>Saving Registration...</span>
                    ) : (
                      <>
                        <span>Register now</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Payment Gateway */}
            {step === 'payment' && activeReg && (
              <div id="ai-payment-section" className="space-y-5">
                <div className="text-left border-b border-slate-100 pb-3">
                  <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100 px-2.5 py-0.5 rounded-full inline-block mb-1">
                    Step 2 • Secure Payment
                  </span>
                  <h3 className="text-xl font-black text-slate-900">
                    Complete Your Registration
                  </h3>
                </div>

                <div className="bg-[#FFF8EE] border border-amber-200 rounded-2xl p-4 text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold text-slate-900">
                    <span>Attendee: {activeReg.name}</span>
                    <span className="font-mono text-base text-[#56131D]">
                      ₹{activeReg.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="text-slate-600">
                    Company: {activeReg.companyName} • Seats: {activeReg.attendeeCount}
                  </div>
                  <div className="text-slate-600">Mobile: {activeReg.mobile}</div>
                </div>

                <div className="bg-[#4E131C] text-white rounded-2xl p-6 shadow-md space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="bg-white/20 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                        Razorpay 256-Bit SSL
                      </span>
                      <h4 className="text-base font-extrabold mt-1">
                        Pay ₹{activeReg.totalAmount.toLocaleString('en-IN')} via Razorpay
                      </h4>
                      <p className="text-[11px] text-amber-200/80 mt-0.5">
                        Supports UPI (GPay, PhonePe, Paytm), Cards &amp; Netbanking.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={processingPayment}
                    onClick={handlePayWithRazorpay}
                    className="w-full py-3.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 text-white font-extrabold text-sm rounded-xl shadow flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
                  >
                    {processingPayment ? (
                      <span>Processing Payment...</span>
                    ) : (
                      <>
                        <Lock className="w-4 h-4" />
                        <span>Pay ₹{activeReg.totalAmount.toLocaleString('en-IN')} with Razorpay</span>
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

            {/* Step 3: Confirmation & Entry Code (WG_AI_001) */}
            {step === 'success' && activeReg && (
              <div id="ai-success-section" className="space-y-5 text-center">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900">
                  Payment Successful! Seat Confirmed
                </h3>
                <p className="text-xs text-slate-600">
                  Your registration for the AI Tools for Business Workshop is verified.
                </p>

                {/* Entry Code Box */}
                <div className="inline-flex flex-col items-center bg-[#4E131C] text-white px-8 py-4 rounded-2xl shadow-md my-2">
                  <span className="text-[10px] uppercase tracking-widest text-amber-200 font-bold">
                    Your Workshop Entry Code
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl font-black font-mono tracking-wider text-white">
                      {activeReg.registrationCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition"
                      title="Copy Entry Code"
                    >
                      {copiedCode ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4 text-white" />}
                    </button>
                  </div>
                </div>

                {/* Digital Pass Preview */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-left text-xs space-y-2">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                    <div>
                      <strong className="text-slate-900 block text-sm">{activeReg.name}</strong>
                      <span className="text-slate-500">{activeReg.companyName} • {activeReg.attendeeCount} Seat(s)</span>
                    </div>
                    <QRCodeSVG
                      value={`${activeReg.registrationCode}|${activeReg.name}|${activeReg.companyName}|${activeReg.attendeeCount}`}
                      size={64}
                    />
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <div>Date: <strong>9 December 2026 (4:00 PM – 7:00 PM)</strong></div>
                    <div>Venue: <strong>WeGrow B School, Sivakasi (Opp. Ayyappan Kovil)</strong></div>
                    <div>Helpline: <strong>+919344337331</strong></div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-3 pt-2 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Print Entry Pass</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('form');
                      setActiveReg(null);
                      setAttendeeCountInput('1');
                      setFormData({
                        name: '',
                        mobile: '',
                        email: '',
                        companyName: '',
                        role: 'Business Leader',
                        attendeeCount: 1,
                        notes: '',
                      });
                    }}
                    className="px-5 py-2.5 bg-white border border-slate-300 text-slate-800 font-bold text-xs rounded-xl hover:bg-slate-100 cursor-pointer"
                  >
                    + Register Another
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 5. WHAT YOU'LL LEARN (Clean 4-Card Module Grid) */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 py-14 no-print">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-[11px] font-black uppercase tracking-widest text-orange-600 bg-orange-100 px-3 py-1 rounded-full inline-block mb-2">
            Workshop Curriculum
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            What You&apos;ll Learn &amp; Master
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Practical skills you can apply in your company immediately after the session.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {learningPoints.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-sm hover:shadow-md transition flex flex-col gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-[#5E1724] text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900 mb-1">{item.title}</h4>
                  <p className="text-xs text-slate-600 leading-relaxed font-medium">{item.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. BOTTOM CALL-TO-ACTION BANNER (Exact matching PDF Page 1 bottom) */}
      <section className="bg-gradient-to-r from-[#D95B16] via-[#EA580C] to-[#C2410C] text-white py-10 px-4 text-center no-print">
        <div className="max-w-3xl mx-auto space-y-4">
          <h3 className="text-2xl sm:text-3xl font-black tracking-tight">
            Ready to transform your business with AI?
          </h3>
          <p className="text-xs sm:text-sm text-orange-100 font-medium">
            Seats for the AI Tools for Business Workshop are limited. Reserve your spot today.
          </p>
          <div>
            <button
              onClick={scrollToForm}
              className="px-8 py-3 bg-white hover:bg-orange-50 text-orange-700 font-extrabold text-sm sm:text-base rounded-full shadow-lg transition transform hover:scale-105 cursor-pointer"
            >
              Register now
            </button>
          </div>
        </div>
      </section>

      {/* 7. FOOTER SECTION (Exact matching PDF Page 2) */}
      <footer className="bg-[#18181B] text-slate-300 py-12 px-4 sm:px-8 border-t border-slate-800 text-xs no-print">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-slate-800">
            {/* Left: WeGrow Brand & Mission */}
            <div className="md:col-span-5 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/wegrow-logo.png"
                  alt="WeGrow"
                  className="h-10 object-contain bg-white p-1 rounded-lg"
                />
                <span className="font-black text-white text-base">WeGrow Skill Campus</span>
              </div>
              <p className="text-slate-400 leading-relaxed text-[11px] max-w-sm">
                WeGrow Skill Campus &amp; B School — practical, community-first learning in Sivakasi, celebrated together.
              </p>
            </div>

            {/* Middle: Explore Links */}
            <div className="md:col-span-3 space-y-2">
              <h5 className="text-white font-extrabold text-xs uppercase tracking-wider mb-2">
                Explore
              </h5>
              <ul className="space-y-1.5 text-slate-400 text-[11px]">
                <li>
                  <button onClick={scrollToForm} className="hover:text-amber-400 transition cursor-pointer">
                    Register for Workshop
                  </button>
                </li>
                <li>
                  <a href="#ai-registration-form" className="hover:text-amber-400 transition">
                    Workshop Schedule &amp; Fees
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=WeGrow+Skill+Campus+Ayyappan+Kovil+Opposite+Police+Station+Road+Sivakasi+626123"
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-amber-400 transition"
                  >
                    Campus Location Map
                  </a>
                </li>
              </ul>
            </div>

            {/* Right: Contact Information (matching PDF Page 2) */}
            <div className="md:col-span-4 space-y-2 text-[11px] text-slate-400">
              <h5 className="text-white font-extrabold text-xs uppercase tracking-wider mb-2">
                Contact
              </h5>
              <div className="space-y-1.5">
                <div>
                  Call:{' '}
                  <a href="tel:9344337331" className="text-white font-bold hover:underline font-mono">
                    +919344337331
                  </a>
                </div>
                <div>
                  Venue: 193/1A Police Station Road (Opp. Ayyappan Kovil), Sivakasi - 626 123
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-slate-500 text-[11px] gap-2">
            <span>© 2026 WeGrow Skill Campus &amp; B School. All rights reserved.</span>
            <span className="text-amber-400 font-bold">
              AI Tools for Business Workshop — 9 December 2026
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AiWorkshopLandingPage;
