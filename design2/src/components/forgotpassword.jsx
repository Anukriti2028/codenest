import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ForgotPassword() {
  const navigate = useNavigate();

  // step 1: email, step 2: otp, step 3: reset
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");

  const [touched, setTouched] = useState({ email: false, otp: false, newPass: false, confirm: false });

  const emailValid = useMemo(() => {
    if (!email) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
  }, [email]);
  const goBack = () => {
  if (window.history.length > 1) navigate(-1);
  else navigate("/");
};

  const otpValid = useMemo(() => /^\d{6}$/.test(otp), [otp]);
  const passValid = useMemo(() => newPass.length >= 8, [newPass]);
  const match = useMemo(() => confirm && confirm === newPass, [confirm, newPass]);

  function sendOtp(e) {
    e.preventDefault();
    setTouched((p) => ({ ...p, email: true }));
    if (!emailValid) return;
    // backend later: send OTP
    setStep(2);
  }

  function verifyOtp(e) {
    e.preventDefault();
    setTouched((p) => ({ ...p, otp: true }));
    if (!otpValid) return;
    // backend later: verify OTP
    setStep(3);
  }

  function resetPassword(e) {
    e.preventDefault();
    setTouched((p) => ({ ...p, newPass: true, confirm: true }));
    if (!passValid || !match) return;
    // backend later: reset
    alert("Password reset successful ✅");
    navigate("/auth");
  }

  return (
    <div className="authTheme">
      <div className="authCard2">
        <div className="authTop2">
          <div className="authBrand2" onClick={() => navigate("/")}>
            <span className="dot2" />
            <span>CodeNest</span>
          </div>
          <h1>Forgot Password</h1>
          <p>
            {step === 1 && "Enter your email to receive an OTP."}
            {step === 2 && "Enter the 6-digit OTP sent to your email."}
            {step === 3 && "Create a new password for your account."}
          </p>
        </div>

        {step === 1 && (
          <form className="authForm2" onSubmit={sendOtp}>
            <div className="field2">
              <label>Email</label>
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                placeholder="you@example.com"
                className={touched.email && email && !emailValid ? "error" : ""}
              />
              {touched.email && email && !emailValid && <span className="err2">Enter a valid email.</span>}
            </div>

            <button className="primary2" disabled={!emailValid} type="submit">
              Send OTP
            </button>

            <p className="bottom2">
              Remembered?{" "}
              <button type="button" className="linkInline2" onClick={() => navigate("/auth")}>
                Back to Login
              </button>
            </p>
          </form>
        )}

        {step === 2 && (
          <form className="authForm2" onSubmit={verifyOtp}>
            <div className="field2">
              <label>OTP</label>
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                onBlur={() => setTouched((p) => ({ ...p, otp: true }))}
                placeholder="6-digit OTP"
                className={touched.otp && otp && !otpValid ? "error" : ""}
              />
              {touched.otp && otp && !otpValid && <span className="err2">OTP must be 6 digits.</span>}
            </div>

            <button className="primary2" disabled={!otpValid} type="submit">
              Verify OTP
            </button>

            <div className="meta2" style={{ marginTop: 10 }}>
              <button type="button" className="link2" onClick={() => setStep(1)}>
                Change email
              </button>
              <button type="button" className="link2" onClick={() => alert("Resend OTP (backend later) ✅")}>
                Resend OTP
              </button>
            </div>
          </form>
        )}

        {step === 3 && (
          <form className="authForm2" onSubmit={resetPassword}>
            <div className="field2">
              <label>New Password</label>
              <input
                type="password"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, newPass: true }))}
                placeholder="Minimum 8 characters"
                className={touched.newPass && newPass && !passValid ? "error" : ""}
              />
              {touched.newPass && newPass && !passValid && <span className="err2">Password must be at least 8 characters.</span>}
            </div>

            <div className="field2">
              <label>Confirm Password</label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                onBlur={() => setTouched((p) => ({ ...p, confirm: true }))}
                placeholder="Re-enter password"
                className={touched.confirm && confirm && !match ? "error" : ""}
              />
              {touched.confirm && confirm && !match && <span className="err2">Passwords do not match.</span>}
            </div>

            <button className="primary2" disabled={!(passValid && match)} type="submit">
              Reset Password
            </button>

            <p className="bottom2">
              Back to{" "}
              <button type="button" className="linkInline2" onClick={() => navigate("/auth")}>
                Login
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
