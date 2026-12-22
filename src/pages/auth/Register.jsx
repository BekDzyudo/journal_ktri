import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiUserPlus, FiPhone } from "react-icons/fi";
import { AuthContext } from "../../context/AuthContext";
import SEO from "../../components/SEO";
import GoogleSignInButton from "../../components/auth/GoogleSignInButton";
import { ROLES } from "../../constants/roles";
import { formatPhoneNumber, cleanPhoneNumber } from "../../utils/phoneFormatter";
import { mapApiFieldErrors, parseApiError } from "../../utils/apiError";
import { getGoogleClientId } from "../../utils/googleAuthApi";

function Register() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "+998 ",
    password: "",
    confirm_password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { auth, login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  // Login sahifasidan kelgan yo'naltirish manzilini (masalan, /send-article) saqlab qolamiz
  const from = location.state?.from;
  const redirectTo =
    typeof from === "string" && from.startsWith("/") && !from.startsWith("//")
      ? from
      : "/dashboard";

  useEffect(() => {
    if (auth) {
      navigate(redirectTo, { replace: true });
    }
  }, [auth, navigate, redirectTo]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'phone_number') {
      const formatted = formatPhoneNumber(value);
      setFormData({
        ...formData,
        [name]: formatted,
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
    
    setFieldErrors({
      ...fieldErrors,
      [name]: "",
    });
    setError("");
  };

  const validatePassword = (password) => {
    if (!password) return "Parol kiritilishi shart";
    if (password.length < 8) return "Parol kamida 8 ta belgidan iborat bo'lishi kerak";
    if (/\s/.test(password)) return "Parolda bo'sh joy bo'lmasligi kerak";
    if (!/[A-Z]/.test(password)) return "Parolda kamida bitta katta harf (A-Z) bo'lishi kerak";
    if (!/[0-9]/.test(password)) return "Parolda kamida bitta raqam bo'lishi kerak";
    if (!/[!@#$%^&*()\-_=+\[\]{};':"\\|,.<>/?`~]/.test(password))
      return "Parolda kamida bitta maxsus belgi bo'lishi kerak (!, @, # va h.k.)";
    return null;
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.first_name.trim()) {
      errors.first_name = "Ism kiritilishi shart";
    }

    if (!formData.last_name.trim()) {
      errors.last_name = "Familiya kiritilishi shart";
    }

    if (!formData.email.trim()) {
      errors.email = "Email kiritilishi shart";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = "Email noto'g'ri formatda";
    }

    const cleanPhone = cleanPhoneNumber(formData.phone_number);
    if (cleanPhone.length < 12) {
      errors.phone_number = "Telefon raqam to'liq emas (12 ta raqam)";
    }

    const pwdError = validatePassword(formData.password);
    if (pwdError) errors.password = pwdError;

    if (!formData.confirm_password) {
      errors.confirm_password = "Parolni tasdiqlang";
    } else if (formData.password !== formData.confirm_password) {
      errors.confirm_password = "Parollar mos kelmadi";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setLoading(true);

    if (!validateForm()) {
      setLoading(false);
      return;
    }

    try {
    
      // Production mode: Real API
      const response = await fetch(`${import.meta.env.VITE_BASE_URL}/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          first_name: formData.first_name,
          last_name: formData.last_name,
          email: formData.email,
          phone_number: formData.phone_number,
          password: formData.password,
          confirm_password: formData.confirm_password,
        }),
      });

      let data;      
      try {
        data = await response.json();
      } catch {
        setError("Server javobi noto'g'ri formatda");
        return;
      }

      if (response.ok) {
        navigate(`/verify-email?email=${encodeURIComponent(formData.email)}`, {
          state: { message: data?.message, ...(from ? { from } : {}) },
        });
      } else {
        const fields = mapApiFieldErrors(data);
        if (Object.keys(fields).length) {
          setFieldErrors((prev) => ({ ...prev, ...fields }));
        }
        setError(parseApiError(data, "Ro'yxatdan o'tishda xatolik"));
      }
    } catch (err) {
      setError("Xatolik yuz berdi. Iltimos qayta urinib ko'ring");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SEO noindex
        title="Ro'yxatdan o'tish"
        description="«O'zbekistonda professional ta'lim» ilmiy jurnali — ro'yxatdan o'tish"
        keywords="ro'yxatdan o'tish, register, KTRI, jurnal"
      />
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="text-center mb-4">
            <Link to="/">
              <img
                src="/new_logo_blue_2026.png"
                alt="Kasbiy ta'limni rivojlantirish instituti logotipi"
                className="mx-auto h-16 w-auto mb-3"
              />
            </Link>
            <h2 className="text-2xl font-bold text-gray-900 mb-1">Ro'yxatdan o'tish</h2>
            <p className="text-sm text-gray-600">Yangi hisob yaratish uchun ma'lumotlarni kiriting</p>
          </div>

          <div className="bg-white shadow-2xl rounded-2xl p-6">
            {error && (
              <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* First Name */}
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Ism
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className={`h-5 w-5 ${fieldErrors.first_name ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    value={formData.first_name}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-2.5 border ${fieldErrors.first_name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="Ismingizni kiriting"
                  />
                </div>
                {fieldErrors.first_name && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.first_name}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Familiya
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className={`h-5 w-5 ${fieldErrors.last_name ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    value={formData.last_name}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-2.5 border ${fieldErrors.last_name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="Familiyangizni kiriting"
                  />
                </div>
                {fieldErrors.last_name && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.last_name}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMail className={`h-5 w-5 ${fieldErrors.email ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-2.5 border ${fieldErrors.email ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="example@gmail.com"
                  />
                </div>
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                )}
              </div>

              {/* Phone Number */}
              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-2">
                  Telefon raqam
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiPhone className={`h-5 w-5 ${fieldErrors.phone_number ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="phone_number"
                    name="phone_number"
                    type="tel"
                    value={formData.phone_number}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-3 py-2.5 border ${fieldErrors.phone_number ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="+998 XX XXX XX XX"
                    maxLength="17"
                  />
                </div>
                {fieldErrors.phone_number && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.phone_number}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Parol
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className={`h-5 w-5 ${fieldErrors.password ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-10 py-2.5 border ${fieldErrors.password ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                  >
                    {showPassword ? (
                      <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.password}</p>
                )}
                {!fieldErrors.password && (
                  <p className="mt-1 text-xs text-gray-500">
                    Kamida 8 belgi, katta harf (A-Z), raqam va maxsus belgi (!@# va h.k.)
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-700 mb-2">
                  Parolni tasdiqlang
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiLock className={`h-5 w-5 ${fieldErrors.confirm_password ? 'text-red-400' : 'text-gray-400'}`} />
                  </div>
                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirm_password}
                    onChange={handleChange}
                    className={`block w-full pl-10 pr-10 py-2.5 border ${fieldErrors.confirm_password ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'} rounded-lg focus:ring-2 focus:border-transparent transition-all duration-200`}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <FiEyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <FiEye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirm_password && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.confirm_password}</p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-lg text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Yuklanmoqda...</span>
                  </>
                ) : (
                  <>
                    <FiUserPlus className="h-5 w-5" />
                    <span>Ro'yxatdan o'tish</span>
                  </>
                )}
              </button>
            </form>

            {getGoogleClientId() ? (
              <>
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-200" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="bg-white px-3 text-gray-500">yoki</span>
                  </div>
                </div>

                <GoogleSignInButton
                  flow="signup"
                  disabled={loading}
                  onError={(msg) => setError(msg)}
                  onAuthenticated={async (data) => {
                    const access = data?.tokens?.access;
                    const refreshToken = data?.tokens?.refresh;
                    if (!access || !refreshToken) {
                      setError(
                        "Server javobida tokenlar topilmadi. Administrator bilan bog'laning.",
                      );
                      return;
                    }
                    const role =
                      data?.user?.rol ?? data?.user?.role ?? ROLES.USER;
                    await login(
                      access,
                      refreshToken,
                      role,
                      data?.user ?? null,
                    );
                    navigate(redirectTo, { replace: true });
                  }}
                />
              </>
            ) : import.meta.env.DEV ? (
              <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-center text-xs text-amber-900">
                Google bilan kirish ko‘rinmayapti: loyiha ildizida{" "}
                <code className="rounded bg-amber-100 px-1">.env</code> yarating,
                ichiga{" "}
                <code className="rounded bg-amber-100 px-1">
                  VITE_GOOGLE_CLIENT_ID
                </code>{" "}
                qo‘ying (masalan{" "}
                <code className="rounded bg-amber-100 px-1">.env.example</code> dan
                nusxa), keyin{" "}
                <code className="rounded bg-amber-100 px-1">npm run dev</code> ni
                to‘xtatib qayta ishga tushiring.
              </p>
            ) : null}

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-600">
                Hisobingiz bormi?{" "}
                <Link
                  to="/login"
                  state={from ? { from } : undefined}
                  className="font-medium text-blue-600 hover:text-blue-500 transition-colors duration-200 cursor-pointer"
                >
                  Tizimga kiring
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-4 text-center">
            <Link
              to="/"
              className="text-sm text-gray-600 hover:text-gray-900 transition-colors duration-200 cursor-pointer"
            >
              ← Bosh sahifaga qaytish
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default Register;
