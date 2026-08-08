/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Lock, LogIn, AlertCircle, CheckCircle2, ShieldCheck, GraduationCap, Zap, RefreshCw, UserCheck, Sparkles, Mail, Check, ArrowLeft } from "lucide-react";
import { loginWithEmailAndPassword, signInWithGoogle, signInWithDirectEmail } from "../firebase";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (user?: any) => void;
  isMandatory?: boolean;
}

export default function AuthModal({ isOpen, onClose, onSuccess, isMandatory = false }: AuthModalProps) {
  const [showAdminForm, setShowAdminForm] = useState(false);
  
  // Admin Login Form States
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Verification Step States (1: Popup, 2: Account Select/Re-auth, 3: Direct Email Match)
  const [verificationStep, setVerificationStep] = useState<1 | 2 | 3 | null>(null);
  const [stepMessage, setStepMessage] = useState<string | null>(null);
  const [step3Email, setStep3Email] = useState("");

  // Common UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    setVerificationStep(1);
    setStepMessage("محاولة التحقق 1: جارٍ التحقق التلقائي عبر نافذة Google...");

    try {
      const u = await signInWithGoogle((step, msg) => {
        setVerificationStep(step);
        setStepMessage(msg);
      });
      if (onSuccess) onSuccess(u);
      onClose();
    } catch (e: any) {
      console.warn("Google sign in pipeline message:", e);
      if (e?.message === "VERIFICATION_STEP_3_REQUIRED") {
        setVerificationStep(3);
        setStepMessage("جارٍ التحقق 3: أدخل بريد Google الإلكتروني للتعرف على حسابك واسترجاع مستواك وXP فوراً.");
      } else {
        setError(e.message || "فشل تسجيل الدخول عبر Google. يمكنك استخدام التحقق الثالث المباشر أدناه.");
        setVerificationStep(null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStep3DirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!step3Email.trim() || !step3Email.includes("@")) {
      setError("يرجى إدخال بريد Google الإلكتروني بشكل صحيح.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const u = await signInWithDirectEmail(step3Email.trim());
      setSuccess("تم التحقق بنجاح! تم استرجاع بيانات الحساب بنجاح.");
      setTimeout(() => {
        if (onSuccess) onSuccess(u);
        onClose();
      }, 500);
    } catch (err: any) {
      setError(err.message || "حدث خطأ أثناء استرجاع الحساب بـ البريد الإلكتروني.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword.trim()) {
      setError("يرجى إدخال البريد الإلكتروني وكلمة المرور الخاصة بالمسؤول.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const u = await loginWithEmailAndPassword(loginEmail.trim(), loginPassword);
      if (onSuccess) onSuccess(u);
      onClose();
    } catch (err: any) {
      console.warn("Admin login notice:", err);
      if (err.code === "auth/invalid-credential" || err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        setError("بيانات دخول المسؤول غير صحيحة.");
      } else {
        setError(err.message || "حدث خطأ أثناء تسجيل دخول المسؤول.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs dir-rtl animate-fade-in">
      <div className="bg-white border-2 border-emerald-100 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden relative">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-white p-6 relative text-center">
          {!isMandatory && (
            <button
              onClick={onClose}
              className="absolute top-4 left-4 p-2 text-emerald-200 hover:text-white hover:bg-white/10 rounded-full transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}

          <div className="flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 shadow-inner shrink-0">
              <GraduationCap className="w-8 h-8 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-xl font-black tracking-tight text-white">AMK English Academy</h2>
              <p className="text-xs text-emerald-200 font-bold mt-1">تسجيل الدخول التلقائي بالنظام الثلاثي لحساب Google</p>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-5">

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 p-3.5 rounded-2xl text-xs font-bold flex items-start gap-2.5 animate-fade-in text-right">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3.5 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in text-right">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* 3 Verification Steps Status Indicators */}
          <div className="bg-gray-50 border border-gray-200/80 p-3.5 rounded-2xl space-y-2">
            <div className="flex items-center justify-between text-xs font-black text-gray-800 border-b border-gray-200 pb-2">
              <span>مراحل التحقق الثلاث لتسجيل الدخول:</span>
              <Sparkles className="w-4 h-4 text-emerald-600" />
            </div>
            
            <div className="grid grid-cols-3 gap-1.5 text-center text-[10px] font-black pt-1">
              <div className={`p-2 rounded-xl transition-all border ${
                verificationStep === 1 ? "bg-emerald-100 text-emerald-950 border-emerald-400 scale-102 shadow-xs" :
                (verificationStep && verificationStep > 1) ? "bg-emerald-50 text-emerald-800 border-emerald-200" :
                "bg-white text-gray-400 border-gray-200"
              }`}>
                <div className="font-extrabold text-[9px] text-gray-500">التحقق 1</div>
                <div>نافذة Google</div>
              </div>

              <div className={`p-2 rounded-xl transition-all border ${
                verificationStep === 2 ? "bg-emerald-100 text-emerald-950 border-emerald-400 scale-102 shadow-xs" :
                (verificationStep && verificationStep > 2) ? "bg-emerald-50 text-emerald-800 border-emerald-200" :
                "bg-white text-gray-400 border-gray-200"
              }`}>
                <div className="font-extrabold text-[9px] text-gray-500">التحقق 2</div>
                <div>اختيار الحساب</div>
              </div>

              <div className={`p-2 rounded-xl transition-all border ${
                verificationStep === 3 ? "bg-amber-100 text-amber-950 border-amber-400 scale-102 shadow-xs" :
                "bg-white text-gray-400 border-gray-200"
              }`}>
                <div className="font-extrabold text-[9px] text-gray-500">التحقق 3</div>
                <div>البريد المباشر</div>
              </div>
            </div>

            {stepMessage && (
              <p className="text-[11px] font-bold text-emerald-900 bg-emerald-50/80 p-2 rounded-xl border border-emerald-200/60 mt-1 text-center animate-fade-in">
                {stepMessage}
              </p>
            )}
          </div>

          {/* Verification Step 3 Direct Email Form (Shown if Step 3 active or manually selected) */}
          {verificationStep === 3 ? (
            <form onSubmit={handleStep3DirectSubmit} className="space-y-3 bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/60 p-4 rounded-2xl border border-amber-200/80 text-right animate-fade-in">
              <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-amber-600" />
                  التحقق 3: أدخل بريد Google لاسترجاع بياناتك
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setVerificationStep(null);
                    setStepMessage(null);
                  }}
                  className="text-[11px] font-bold text-gray-500 hover:text-gray-800 flex items-center gap-1 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>رجوع</span>
                </button>
              </div>

              <p className="text-[11px] font-bold text-amber-900 leading-relaxed">
                سيقوم النظام فوراً بالبحث عن بريدك وسحب جميع نقاطك (XP)، مستواك الحالي، وإنجازاتك المسجلة سابقاً في القاعدة:
              </p>

              <div className="space-y-1">
                <input
                  type="email"
                  required
                  placeholder="أدخل بريد Google (example@gmail.com)"
                  value={step3Email}
                  onChange={(e) => setStep3Email(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-amber-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:border-amber-600 dir-ltr text-right shadow-xs"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white font-black text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>تأكيد واسترجاع الحساب والمستوى</span>
              </button>
            </form>
          ) : (
            /* Primary Google Sign-In Button */
            <div className="space-y-3 text-center">
              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="w-full py-4 px-5 bg-white hover:bg-gray-50 border-2 border-emerald-600 hover:border-emerald-700 rounded-2xl text-sm font-black text-gray-900 shadow-md hover:shadow-lg transition-all transform active:scale-98 flex items-center justify-center gap-3 cursor-pointer group"
              >
                {loading ? (
                  <RefreshCw className="w-5 h-5 text-emerald-700 animate-spin" />
                ) : (
                  <svg className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                )}
                <span className="text-emerald-950 font-black">
                  {loading ? "جاري البدء في مراحل التحقق لـ Google..." : "متابعة من خلال حساب Google"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setVerificationStep(3);
                  setStepMessage("التحقق المباشر بريد Google الإلكتروني:");
                }}
                className="text-[11px] font-bold text-gray-500 hover:text-emerald-800 transition-colors cursor-pointer underline block mx-auto"
              >
                هل واجهت مشكلة؟ الانتقال المباشر إلى (التحقق 3) بالبريد
              </button>
            </div>
          )}

          {/* Admin Login Section at the Bottom */}
          <div className="pt-3 border-t border-gray-100 text-center">
            {!showAdminForm ? (
              <button
                type="button"
                onClick={() => {
                  setShowAdminForm(true);
                  setError(null);
                }}
                className="text-xs font-bold text-gray-500 hover:text-emerald-800 transition-colors cursor-pointer underline flex items-center justify-center gap-1.5 mx-auto"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>تسجيل دخول المسؤول (الأدمن)</span>
              </button>
            ) : (
              <form onSubmit={handleAdminLogin} className="space-y-3 pt-2 text-right bg-gray-50 p-4 rounded-2xl border border-gray-200 animate-fade-in">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <span className="text-xs font-black text-gray-900 flex items-center gap-1">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    دخول المسؤول بكلمة المرور
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAdminForm(false)}
                    className="text-[11px] font-bold text-rose-600 hover:underline"
                  >
                    إلغاء
                  </button>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-600 block">بريد المسؤول</label>
                  <input
                    type="email"
                    required
                    placeholder="admin@example.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:border-emerald-600 dir-ltr text-right"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-600 block">كلمة المرور</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-gray-300 rounded-xl text-xs font-bold text-gray-900 focus:outline-none focus:border-emerald-600 dir-ltr text-right"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-black text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{loading ? "جاري التحقق..." : "دخول إلى لوحة الإدارة"}</span>
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}

