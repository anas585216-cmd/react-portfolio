import { useState } from "react";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  setPersistence,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile
} from "firebase/auth";
import { auth } from "../lib/auth.js";

const errorMessages = {
  "auth/email-already-in-use": "An account already exists with this email.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password": "Choose a stronger password (at least 6 characters).",
  "auth/user-not-found": "No account was found with that email.",
  "auth/wrong-password": "The password is incorrect.",
  "auth/invalid-credential": "The email or password is incorrect.",
  "auth/too-many-requests": "Too many attempts. Please try again later.",
  "auth/popup-closed-by-user": "The sign-in popup was closed before completing.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
  "auth/cancelled-popup-request": "Another sign-in popup is already open.",
  "auth/unauthorized-domain": "This website domain is not authorized in Firebase.",
  "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase.",
  "auth/network-request-failed": "Network error. Check your connection and try again."
};

function getErrorMessage(error) {
  return errorMessages[error.code] || "Authentication failed. Please try again.";
}

function getNextPage() {
  return new URLSearchParams(window.location.search).get("next") === "admin.html"
    ? "admin.html"
    : "index.html";
}

function PasswordToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      className="toggle-password"
      aria-label={visible ? "Hide password" : "Show password"}
      onClick={onToggle}
    >
      <i className={`fa-regular ${visible ? "fa-eye-slash" : "fa-eye"}`} />
    </button>
  );
}

function AuthField({ mode, icon, id, name, type, placeholder, autoComplete, value, onChange, visible, onToggle }) {
  const signup = mode === "signup";
  const className = `${signup ? "signup-field" : "input-field"}${type === "password" ? " password-field" : ""}`;
  const iconClassName = signup ? "signup-icon" : "field-icon";
  return (
    <div className={className}>
      <span className={iconClassName}><i className={icon} /></span>
      <input
        type={type === "password" && visible ? "text" : type}
        id={id || name}
        name={name}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required
        value={value}
        onChange={onChange}
      />
      {type === "password" && <PasswordToggle visible={visible} onToggle={onToggle} />}
    </div>
  );
}

export default function AuthPage({ mode }) {
  const signup = mode === "signup";
  const savedEmail = signup ? "" : localStorage.getItem("rememberedLoginEmail") || "";
  const [values, setValues] = useState({
    fullName: "",
    email: savedEmail,
    password: "",
    confirmPassword: ""
  });
  const [remember, setRemember] = useState(!signup && Boolean(savedEmail));
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [notice, setNotice] = useState({ text: "", success: false });
  const [busy, setBusy] = useState(false);

  function updateValue(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function togglePassword(name) {
    setVisiblePasswords((current) => ({ ...current, [name]: !current[name] }));
  }

  async function submit(event) {
    event.preventDefault();
    const email = values.email.trim();
    const password = values.password;

    if (signup) {
      if (!values.fullName.trim() || !email || !password || !values.confirmPassword) {
        setNotice({ text: "Please complete all required fields.", success: false });
        return;
      }
      if (password.length < 8) {
        setNotice({ text: "Password must be at least 8 characters long.", success: false });
        return;
      }
      if (password !== values.confirmPassword) {
        setNotice({ text: "Passwords do not match.", success: false });
        return;
      }
      if (!event.currentTarget.elements.termsAgreement.checked) {
        setNotice({ text: "You must agree to the Terms of Service and Privacy Policy.", success: false });
        return;
      }
    } else if (!email || !password) {
      setNotice({ text: "Please enter both your email and password.", success: false });
      return;
    }

    setBusy(true);
    try {
      if (signup) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(credential.user, { displayName: values.fullName.trim() });
      } else {
        await setPersistence(
          auth,
          remember ? browserLocalPersistence : browserSessionPersistence
        );
        await signInWithEmailAndPassword(auth, email, password);
        if (remember) localStorage.setItem("rememberedLoginEmail", email);
        else localStorage.removeItem("rememberedLoginEmail");
      }

      setNotice({ text: signup
        ? "Account created successfully. Redirecting..."
        : "Signed in successfully. Redirecting...", success: true });
      window.location.assign(getNextPage());
    } catch (error) {
      setNotice({ text: getErrorMessage(error), success: false });
      setBusy(false);
    }
  }

  async function forgotPassword(event) {
    event.preventDefault();
    const email = values.email.trim();
    if (!email) {
      setNotice({ text: "Enter your email address first, then choose Forgot password.", success: false });
      document.getElementById("loginEmail")?.focus();
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email);
      setNotice({ text: "Password reset email sent. Check your inbox.", success: true });
    } catch (error) {
      setNotice({ text: getErrorMessage(error), success: false });
    }
  }

  async function googleSignIn() {
    if (signup && !document.getElementById("termsAgreement").checked) {
      setNotice({ text: "You must agree to the Terms of Service and Privacy Policy.", success: false });
      return;
    }
    setBusy(true);
    try {
      if (!signup) {
        await setPersistence(
          auth,
          remember ? browserLocalPersistence : browserSessionPersistence
        );
      }
      await signInWithPopup(auth, new GoogleAuthProvider());
      setNotice({ text: "Signed in successfully. Redirecting...", success: true });
      window.location.assign(getNextPage());
    } catch (error) {
      setNotice({ text: getErrorMessage(error), success: false });
      setBusy(false);
    }
  }

  return (
    <main className={signup ? "signup-shell" : "login-shell"} aria-labelledby={`${mode}-title`}>
      <h1 id={`${mode}-title`}>{signup ? "Create Account" : "Login"}</h1>
      <p className={signup ? "signup-subtitle" : "login-subtitle"}>
        {signup ? "Fill in the details below to get started." : "Enter your email and Password to access your account."}
      </p>

      <form
        id={`${mode}Form`}
        className={signup ? "signup-form" : "login-form"}
        noValidate
        onSubmit={submit}
      >
        {signup && (
          <AuthField
            mode={mode}
            icon="fa-solid fa-user"
            id="signupName"
            name="fullName"
            type="text"
            placeholder="Full name"
            autoComplete="name"
            value={values.fullName}
            onChange={updateValue}
          />
        )}
        <AuthField
          mode={mode}
          icon="fa-solid fa-envelope"
          id={signup ? "signupEmail" : "loginEmail"}
          name="email"
          type="email"
          placeholder="Email address"
          autoComplete={signup ? "email" : "username"}
          value={values.email}
          onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))}
        />
        <AuthField
          mode={mode}
          icon="fa-solid fa-lock"
          id={signup ? "signupPassword" : "loginPassword"}
          name="password"
          type="password"
          placeholder="Password"
          autoComplete={signup ? "new-password" : "current-password"}
          value={values.password}
          onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))}
          visible={visiblePasswords.password}
          onToggle={() => togglePassword("password")}
        />
        {signup && (
          <AuthField
            mode={mode}
            icon="fa-solid fa-lock"
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            placeholder="Confirm Password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(event) => setValues((current) => ({ ...current, confirmPassword: event.target.value }))}
            visible={visiblePasswords.confirmPassword}
            onToggle={() => togglePassword("confirmPassword")}
          />
        )}

        {signup ? (
          <label className="checkbox-row" htmlFor="termsAgreement">
            <input type="checkbox" id="termsAgreement" name="termsAgreement" required />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>
        ) : (
          <div className="options-row">
            <label className="remember-me" htmlFor="rememberMe">
              <input
                type="checkbox"
                id="rememberMe"
                name="rememberMe"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="text-link" onClick={forgotPassword}>Forgot password?</a>
          </div>
        )}

        <button type="submit" className={signup ? "primary-signup-btn" : "primary-login-btn"} disabled={busy}>
          <span>{signup ? "Create Account" : "Login"}</span>
          <i className="fa-solid fa-arrow-right" aria-hidden="true" />
        </button>

        <p
          id={`${mode}Notice`}
          className={signup ? "signup-notice" : "login-notice"}
          role="status"
          aria-live="polite"
          style={{ color: notice.success ? "#1d7a45" : "#a63b1f" }}
        >
          {notice.text}
        </p>

        <div className="divider" aria-hidden="true">
          <span /><strong>or</strong><span />
        </div>
        <div className="social-actions">
          <button type="button" className="social-btn google-btn" aria-label="Continue with Google" disabled={busy} onClick={googleSignIn}>
            <span className="google-mark">G</span>
            <span>Continue with Google</span>
          </button>
        </div>

        {mode === "login" && (
          <p className="legal-copy">
            By continuing,you agree to our<br />
            <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
          </p>
        )}
      </form>
    </main>
  );
}
