
import React, { useState, useRef, useEffect } from "react";
import axios from "axios";
import "./Login.css";

const API = "http://localhost:8080";
const OTP_EXPIRY_SECONDS = 120;

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [step, setStep] = useState(1);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  // timers
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [otpExpiry, setOtpExpiry] = useState(OTP_EXPIRY_SECONDS);
  const [otpExpired, setOtpExpired] = useState(false);

  // success
  const [success, setSuccess] = useState(false);

  const inputs = useRef([]);

 //sound ke lie 
  const playSuccessSound = () => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();

    // deep bass
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = "sine";
    bass.frequency.value = 180;
    bass.connect(bassGain);
    bassGain.connect(ctx.destination);

    bassGain.gain.setValueAtTime(0.45, ctx.currentTime);
    bassGain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.35
    );

    bass.start();
    bass.stop(ctx.currentTime + 0.35);

    // confirmation click
    const click = ctx.createOscillator();
    const clickGain = ctx.createGain();
    click.type = "triangle";
    click.frequency.value = 900;
    click.connect(clickGain);
    clickGain.connect(ctx.destination);

    clickGain.gain.setValueAtTime(0.25, ctx.currentTime + 0.36);
    clickGain.gain.exponentialRampToValueAtTime(
      0.001,
      ctx.currentTime + 0.6
    );

    click.start(ctx.currentTime + 0.36);
    click.stop(ctx.currentTime + 0.6);
  };

  //resend timer 
  useEffect(() => {
    if (step !== 2) return;

    setResendTimer(60);
    setCanResend(false);

    const i = setInterval(() => {
      setResendTimer((t) => {
        if (t <= 1) {
          clearInterval(i);
          setCanResend(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(i);
  }, [step]);

  /* OTP EXPIRY */
  useEffect(() => {
    if (step !== 2) return;

    setOtpExpiry(OTP_EXPIRY_SECONDS);
    setOtpExpired(false);

    const i = setInterval(() => {
      setOtpExpiry((t) => {
        if (t <= 1) {
          clearInterval(i);
          setOtpExpired(true);
          setMsg("OTP expired. Please resend.");
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => clearInterval(i);
  }, [step]);

  /*  SEND OTP */
  const sendOtp = async () => {
    if (!email) return setMsg("Enter email");

    try {
      setLoading(true);
      setMsg("");
      await axios.post(`${API}/auth/send-otp`, { email });
      setOtp(Array(6).fill(""));
      setStep(2);
    } catch {
      setMsg("Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  /*  RESEND OTP */
  const resendOtp = async () => {
    if (!canResend) return;

    try {
      setLoading(true);
      setMsg("");
      await axios.post(`${API}/auth/send-otp`, { email });
      setOtp(Array(6).fill(""));
      setOtpExpired(false);
      setOtpExpiry(OTP_EXPIRY_SECONDS);
      setResendTimer(60);
      setCanResend(false);
    } catch {
      setMsg("Failed to resend OTP");
    } finally {
      setLoading(false);
    }
  };

  /*  VERIFY OTP */
  const verifyOtp = async () => {
    if (otpExpired) return setMsg("OTP expired");

    const code = otp.join("");
    if (code.length !== 6) return setMsg("Enter 6 digit OTP");

    try {
      setLoading(true);
      const res = await axios.post(`${API}/auth/verify-otp`, {
        email,
        otp: code,
      });

      localStorage.setItem("token", res.data.token);

      //  SUCCESS (DESKTOP)
      playSuccessSound();
      setSuccess(true);

      setTimeout(() => {
        onLogin();
      }, 1400);
    } catch {
      setMsg("Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  /* OTP INPUT */
  const handleOtp = (v, i) => {
    if (!/^\d?$/.test(v)) return;
    const copy = [...otp];
    copy[i] = v;
    setOtp(copy);
    if (v && inputs.current[i + 1]) inputs.current[i + 1].focus();
  };

  /* 🖥 UI */
  return (
    <div className="auth-root">
      <div className="auth-box">
        <div className="auth-left">
          <h1>Genie Drive</h1>
          <p>Passwordless • Secure • Fast</p>
        </div>

        <div className="auth-right">
          {!success && (
            <>
              <h2>{step === 1 ? "Sign in" : "Verify OTP"}</h2>

              {step === 1 && (
                <>
                  <input
                    className="field"
                    type="email"
                    placeholder="Email address"
                    value={email}
                    disabled={loading}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <button onClick={sendOtp} disabled={loading}>
                    {loading ? "Sending..." : "Continue"}
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <div className="otp-row">
                    {otp.map((d, i) => (
                      <input
                        key={i}
                        ref={(el) => (inputs.current[i] = el)}
                        maxLength="1"
                        value={d}
                        disabled={otpExpired}
                        onChange={(e) => handleOtp(e.target.value, i)}
                      />
                    ))}
                  </div>

                  <button
                    onClick={verifyOtp}
                    disabled={loading || otpExpired}
                  >
                    {loading ? "Verifying..." : "Login"}
                  </button>

                  <div className="timers">
                    <span className="expiry">
                      OTP expires in {Math.floor(otpExpiry / 60)}:
                      {(otpExpiry % 60).toString().padStart(2, "0")}
                    </span>

                    {!canResend ? (
                      <span className="resend-disabled">
                        Resend in 00:{resendTimer.toString().padStart(2, "0")}
                      </span>
                    ) : (
                      <span className="resend-btn" onClick={resendOtp}>
                        Resend OTP
                      </span>
                    )}
                  </div>

                  <span className="back" onClick={() => setStep(1)}>
                    Change email
                  </span>
                </>
              )}

              {msg && <p className="msg">{msg}</p>}
            </>
          )}

          {/* 🎉 SUCCESS */}
          {success && (
            <div className="success-box">
              <div className="checkmark">
                <svg viewBox="0 0 52 52">
                  <circle cx="26" cy="26" r="25" />
                  <path d="M14 27 l7 7 l17 -17" />
                </svg>
              </div>
              <h3>Login Successful</h3>
              <p>Redirecting...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
