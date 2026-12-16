import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '../services/api';
import { PaytechWorkshopRegistration } from '../types';
import {
  Code2,
  CreditCard,
  Database,
  Server,
  ShieldCheck,
  Calendar,
  Clock,
  MapPin,
  Phone,
  CheckCircle2,
  ArrowRight,
  Printer,
  Copy,
  Check,
  User,
  Building2,
  Mail,
  MessageCircle,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface PaytechWorkshopLandingPageProps {
  onGoToAdmin: () => void;
}

const SKILL_LEVELS = [
  'Beginner (Student / Fresher)',
  'Intermediate (Knows Basic HTML/Python)',
  'Final Year / Graduate',
  'Working Professional / Freelancer',
];

export const PaytechWorkshopLandingPage: React.FC<PaytechWorkshopLandingPageProps> = () => {
  const [registered, setRegistered] = useState<PaytechWorkshopRegistration | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    whatsapp: '',
    email: '',
    collegeOrCompany: '',
    city: 'Sivakasi',
    skillLevel: 'Beginner (Student / Fresher)',
    notes: '',
  });
  const [sameAsMobile, setSameAsMobile] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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
    if (!formData.collegeOrCompany.trim()) {
      setError('Please enter your College or Company name.');
      return;
    }

    try {
      setLoading(true);
      const res = await api.registerPaytechWorkshop({
        ...formData,
        whatsapp: sameAsMobile ? formData.mobile : formData.whatsapp || formData.mobile,
      });
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      setRegistered(res);
      setTimeout(() => {
        document.getElementById('paytech-pass-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!registered?.registrationCode) return;
    navigator.clipboard.writeText(registered.registrationCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const scrollToForm = () => {
    document.getElementById('paytech-register-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const buildItems = [
    { icon: Code2, title: 'React Payment UI' },
    { icon: Server, title: 'Python Flask API' },
    { icon: CreditCard, title: 'Razorpay Test Checkout' },
    { icon: ShieldCheck, title: 'Course Fee Payment (Name, Course & Amount)' },
    { icon: Database, title: 'Payment Verification & Transaction Records (SQLite)' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* HERO SECTION */}
      <section className="bg-blue-950 text-white py-10 px-4 no-print border-b border-blue-900">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Workshop Details */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-amber-400 text-blue-950 px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>FREE Workshop • Limited Seats Only!</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              PAYTECH BUILDER
              <span className="block text-lg sm:text-2xl font-bold text-amber-300 mt-1">
                Build an Online Payment Gateway (React + Python + Razorpay)
              </span>
            </h1>

            <p className="text-sm text-slate-200 font-medium">
              Understand the complete payment flow — from Pay Now to Verified! • Beginner Friendly | Practical Workshop
            </p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-slate-200 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-400" /> 19 December
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-amber-400" /> 10 AM – 12 PM
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-amber-400" /> WeGrow B-School, Ayyappan Kovil Opp., Sivakasi – 626123
              </span>
              <a
                href="tel:9344337331"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-white font-mono font-bold"
              >
                <Phone className="w-4 h-4" /> 93443 37331
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={scrollToForm}
                className="px-7 py-3.5 bg-amber-400 hover:bg-amber-300 text-blue-950 font-black text-sm sm:text-base rounded-2xl shadow-md transition inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Register Now — FREE</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href="https://wa.me/919344337331?text=Hello%20WeGrow,%20I%20would%20like%20to%20register%20for%20the%20Free%20PayTech%20Builder%20Workshop"
                target="_blank"
                rel="noreferrer"
                className="px-5 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-2xl shadow-xs transition inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>
            </div>
          </div>

          {/* Right: Official Poster */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="bg-white p-2 rounded-3xl shadow-2xl border-2 border-amber-400/50 max-w-sm w-full">
              <img
                src="/paytech-workshop-poster.jpg"
                alt="WeGrow PayTech Builder FREE Workshop Poster"
                className="w-full h-auto rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* WHAT YOU'LL BUILD (5 Items from Poster) */}
      <section className="max-w-6xl mx-auto px-4 py-10 no-print">
        <h2 className="text-xl sm:text-2xl font-black text-blue-950 text-center mb-6">
          What You&apos;ll Build (Hands-on Live Project)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {buildItems.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col items-center text-center gap-2.5"
              >
                <div className="w-10 h-10 rounded-xl bg-blue-950 text-amber-400 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-slate-800 leading-snug">{item.title}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* FREE REGISTRATION FORM / INSTANT PASS */}
      <section id="paytech-register-form" className="max-w-3xl mx-auto px-4 pb-16 scroll-mt-20">
        <div className="bg-white rounded-3xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-blue-950 text-white p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest bg-amber-400 text-blue-950 px-2.5 py-0.5 rounded-full inline-block mb-1">
                {registered ? 'Seat Confirmed' : '19 December • 10 AM – 12 PM'}
              </span>
              <h2 className="text-xl font-black">PayTech Builder Workshop</h2>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-300 block">Entry Fee</span>
              <span className="text-2xl font-black text-amber-400 font-mono">FREE</span>
            </div>
          </div>

          {error && (
            <div className="p-4 mx-6 mt-6 bg-red-50 border-l-4 border-red-600 text-red-800 text-xs font-semibold rounded-r-lg flex items-center justify-between gap-3">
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

          {!registered ? (
            <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-4">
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
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-900 outline-none"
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
                      placeholder="10-digit mobile number"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-slate-700 uppercase">
                      WhatsApp Number
                    </label>
                    <label className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={sameAsMobile}
                        onChange={(e) => setSameAsMobile(e.target.checked)}
                      />
                      Same as mobile
                    </label>
                  </div>
                  <input
                    type="tel"
                    disabled={sameAsMobile}
                    placeholder="WhatsApp number"
                    value={sameAsMobile ? formData.mobile : formData.whatsapp}
                    onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium disabled:bg-slate-100 focus:ring-2 focus:ring-blue-900 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      placeholder="you@gmail.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    College / Company Name <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      placeholder="Your college or company name"
                      value={formData.collegeOrCompany}
                      onChange={(e) => setFormData({ ...formData, collegeOrCompany: e.target.value })}
                      className="w-full pl-9 pr-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-900 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    City / Town
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Sivakasi"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-900 outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Current Skill / Experience Level
                  </label>
                  <select
                    value={formData.skillLevel}
                    onChange={(e) => setFormData({ ...formData, skillLevel: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium bg-white focus:ring-2 focus:ring-blue-900 outline-none"
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-blue-950 hover:bg-slate-900 text-amber-300 font-extrabold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <span>Registering Your Seat...</span>
                ) : (
                  <>
                    <span>Confirm Free Registration</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <div id="paytech-pass-section" className="p-6 sm:p-8 space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center">
                <div className="w-14 h-14 bg-emerald-600 text-white rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-black text-emerald-950">
                  Free Seat Confirmed!
                </h3>
                <p className="text-xs text-emerald-800 mt-1">
                  19 December • 10 AM – 12 PM • WeGrow B-School, Sivakasi
                </p>

                <div className="mt-5 inline-flex flex-col items-center bg-blue-950 text-white px-8 py-4 rounded-2xl shadow-md">
                  <span className="text-[10px] uppercase tracking-widest text-amber-300 font-bold">
                    Your Workshop Entry Code
                  </span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl font-black font-mono tracking-wider">
                      {registered.registrationCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="p-2 bg-white/10 hover:bg-white/20 rounded-lg transition no-print"
                      title="Copy Entry Code"
                    >
                      {copiedCode ? (
                        <Check className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-amber-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Printable Pass */}
              <div className="bg-white border-2 border-slate-300 rounded-3xl p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-200 pb-4 mb-4">
                  <div className="flex items-center gap-3">
                    <img src="/wegrow-logo.png" alt="WeGrow" className="h-11 object-contain" />
                    <div>
                      <h4 className="font-black text-blue-950 text-base">
                        PayTech Builder Workshop (FREE)
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        19 Dec • 10 AM – 12 PM • WeGrow B-School, Sivakasi – 626123
                      </p>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-200">
                    <QRCodeSVG
                      value={`${registered.registrationCode}|${registered.name}|${registered.mobile}`}
                      size={76}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200">
                  <div>
                    <span className="text-slate-400 block font-semibold">Entry Code:</span>
                    <span className="font-black font-mono text-blue-950 text-sm">
                      {registered.registrationCode}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Name:</span>
                    <span className="font-extrabold text-blue-950">{registered.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Mobile:</span>
                    <span className="font-bold font-mono text-slate-800">{registered.mobile}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">College / Company:</span>
                    <span className="font-bold text-slate-800">{registered.collegeOrCompany}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">City:</span>
                    <span className="font-bold text-slate-800">{registered.city || 'Sivakasi'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-semibold">Level:</span>
                    <span className="font-bold text-slate-800">{registered.skillLevel}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
                  <span>React + Python + Razorpay Hands-on Live Project</span>
                  <span>Helpline: <strong>93443 37331</strong></span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-6 py-3 bg-blue-950 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print / Save Entry Pass</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRegistered(null);
                    setFormData({
                      name: '',
                      mobile: '',
                      whatsapp: '',
                      email: '',
                      collegeOrCompany: '',
                      city: 'Sivakasi',
                      skillLevel: 'Beginner (Student / Fresher)',
                      notes: '',
                    });
                  }}
                  className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-300 cursor-pointer"
                >
                  + Register Another Person
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default PaytechWorkshopLandingPage;
