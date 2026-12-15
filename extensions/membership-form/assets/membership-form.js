let signaturePadActive = !1,
    isDrawing = !1,
    ctx,
    countdownInterval,
    currentEmail = "";
document.addEventListener("DOMContentLoaded", function () {
    const e = document.getElementById("membership-signature-pad");
    if (e) {
        (ctx = e.getContext("2d")),
            e.addEventListener("mousedown", t),
            e.addEventListener("mousemove", n),
            e.addEventListener("mouseup", o),
            e.addEventListener("mouseout", o),
            e.addEventListener("touchstart", (e) => t(e.touches[0])),
            e.addEventListener("touchmove", (e) => {
                e.preventDefault(), n(e.touches[0]);
            }),
            e.addEventListener("touchend", o),
            document.getElementById("membership-clear-signature").addEventListener("click", () => {
                ctx.clearRect(0, 0, e.width, e.height),
                    (signaturePadActive = !1),
                    (document.getElementById("membership-signature-data").value = "");
            });
        const i = document.getElementById("membership-btn-google-auth"),
            r = document.getElementById("membership-btn-facebook-auth");
        i &&
            i.addEventListener("click", function () {
                const e = document.getElementById("membership-reg-form"),
                    t = e.getAttribute("data-shop"),
                    n = e.getAttribute("data-proxy-url");
                if (!t) return void alert("Shop domain not found. Please refresh.");
                const o = window.location.pathname + window.location.search;
                window.location.href = `${n}/google/login?shop=${encodeURIComponent(t)}&return_to=${encodeURIComponent(o)}`;
            }),
            r &&
            r.addEventListener("click", function () {
                const e = document.getElementById("membership-reg-form"),
                    t = e.getAttribute("data-shop"),
                    n = e.getAttribute("data-proxy-url");
                if (!t) return void alert("Shop domain not found. Please refresh.");
                const o = window.location.pathname + window.location.search;
                window.location.href = `${n}/facebook/login?shop=${encodeURIComponent(t)}&return_to=${encodeURIComponent(o)}`;
            });
    }
    const otpInput = document.getElementById("membership-otp-code");
    otpInput && (otpInput.value = "");
    const i = new URLSearchParams(window.location.search),
        r = i.get("oauth_token");
    r &&
        (s(r),
            (function () {
                const e = window.location.protocol + "//" + window.location.host + window.location.pathname;
                window.history.replaceState({ path: e }, "", e);
            })()),
        window.addEventListener("pageshow", function (e) {
            (e.persisted || (window.performance && 2 === window.performance.navigation.type)) && a();
        });
});
function a() {
    const e = document.getElementById("membership-reg-form"),
        t = document.getElementById("membership-signature-pad");
    e && e.reset(), ctx && t && ctx.clearRect(0, 0, t.width, t.height), (signaturePadActive = !1);
    const n = document.getElementById("membership-signature-data");
    n && (n.value = "");
    const otpInput = document.getElementById("membership-otp-code");
    otpInput && (otpInput.value = "");
    document.body.removeAttribute("data-oauth-token"),
        ["membership-firstName", "membership-lastName", "membership-email"].forEach((e) => {
            const t = document.getElementById(e);
            t && ((t.readOnly = !1), (t.value = ""));
        });
}
async function s(e) {
    c("Google account linked. Please complete the signature below.");
    try {
        const t = document.getElementById("membership-reg-form").getAttribute("data-proxy-url"),
            n = await fetch(`${t}/oauth-data?token=${e}`),
            o = await n.json();
        if (o.success) {
            const { firstName: t, lastName: n, email: i } = o.data,
                r = document.getElementById("membership-firstName"),
                a = document.getElementById("membership-lastName"),
                s = document.getElementById("membership-email");
            r && ((r.value = t), t && (r.readOnly = !0)),
                a && ((a.value = n), n && (a.readOnly = !0)),
                s && ((s.value = i), i && (s.readOnly = !0)),
                document.body.setAttribute("data-oauth-token", e),
                (document.querySelector(".signature-box-container").style.border = "2px solid #000");
        } else u(o.message || "Failed to load Google profile data.");
    } catch (e) {
        console.error("OAuth Data Fetch Error:", e), u("Server error loading Google data.");
    }
}
function t(e) {
    (isDrawing = !0), (signaturePadActive = !0), n(e);
}
function n(e) {
    if (isDrawing) {
        const t = document.getElementById("membership-signature-pad").getBoundingClientRect(),
            n = e.clientX - t.left,
            o = e.clientY - t.top;
        (ctx.lineWidth = 2),
            (ctx.lineCap = "round"),
            (ctx.strokeStyle = "#000"),
            ctx.lineTo(n, o),
            ctx.stroke(),
            ctx.beginPath(),
            ctx.moveTo(n, o);
    }
}
function o() {
    (isDrawing = !1), ctx.beginPath();
    const e = document.getElementById("membership-signature-pad");
    
    // Compress signature: draw on white background and convert to JPEG
    const tmpCanvas = document.createElement("canvas");
    tmpCanvas.width = e.width;
    tmpCanvas.height = e.height;
    const tmpCtx = tmpCanvas.getContext("2d");
    tmpCtx.fillStyle = "#ffffff";
    tmpCtx.fillRect(0, 0, tmpCanvas.width, tmpCanvas.height);
    tmpCtx.drawImage(e, 0, 0);
    
    document.getElementById("membership-signature-data").value = tmpCanvas.toDataURL("image/jpeg", 0.5);
}
function i() {
    document.querySelectorAll(".error-message").forEach((e) => (e.innerText = ""));
    const e = document.getElementById("membership-global-message");
    e && ((e.className = "message-container hidden"), (e.innerText = ""));
}
function r(e, t) {
    const n = document.getElementById(e);
    n && (n.innerText = t);
}
function c(e) {
    const t = document.getElementById("membership-global-message");
    t && ((t.className = "message-container success-message"), (t.innerText = e));
}
function u(e) {
    const t = document.getElementById("membership-global-message");
    t && ((t.className = "message-container error-message-global"), (t.innerText = e));
}
async function handleRegistrationSubmit(e) {
    e.preventDefault(), i();
    let t = !0;
    const n = document.getElementById("membership-firstName").value.trim(),
        o = document.getElementById("membership-lastName").value.trim(),
        a = document.getElementById("membership-email").value.trim(),
        s = document.getElementById("membership-agreement-confirm").checked;
    if (
        (n || (r("membership-error-firstName", "First name is required"), (t = !1)),
            o || (r("membership-error-lastName", "Last name is required"), (t = !1)),
            a
                ? /^\S+@\S+\.\S+$/.test(a) || (r("membership-error-email", "Please enter a valid email"), (t = !1))
                : (r("membership-error-email", "Email is required"), (t = !1)),
            signaturePadActive || (r("membership-error-signature", "Signature is required."), (t = !1)),
            s || (r("membership-error-agreement", "You must accept the terms"), (t = !1)),
            !t)
    )
        return;
    const l = document.getElementById("membership-submit-registration");
    (l.disabled = !0), l.classList.add("btn-loading");
    try {
        const e = document.body.getAttribute("data-oauth-token");
        const formData = {
            firstName: n,
            lastName: o,
            email: a,
            signature: document.getElementById("membership-signature-data").value,
            agreement: s,
            oauthToken: e || null,
        };
        const proxyUrl = document.getElementById("membership-reg-form").getAttribute("data-proxy-url");
        const response = await fetch(`${proxyUrl}/initiate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(formData),
        });
        if (!response.ok) {
            if (response.status === 413)
                throw new Error("Signature payload is too large. Please try drawing a simpler signature.");
            if (response.status === 504) throw new Error("Network timeout: Email service is busy. Please try again.");
            if (response.status === 502) throw new Error("Bad Gateway: Server is currently unreachable.");
        }
        let d = await response.json();
        if (d.success) {
            if (d.redirect) return void (window.location.href = d.redirect);
            (currentEmail = a),
                (document.getElementById("membership-otp-code").value = ""),
                document.getElementById("membership-reg-form").classList.add("hidden"),
                document.getElementById("membership-otp-verification-container").classList.remove("hidden"),
                c(d.message || "Verification code sent successfully!"),
                m();
        } else u(d.message || "Failed to initiate registration.");
    } catch (err) {
        console.error("Registration error:", err);
        const msg = err instanceof SyntaxError ? "Server error: Invalid response format." : err.message;
        u(msg || "Server error. Please try again or contact support.");
    } finally {
        (l.disabled = !1), l.classList.remove("btn-loading");
    }
}
function m() {
    clearInterval(countdownInterval);
    let e = 60;
    const t = document.getElementById("membership-resend-otp-btn");
    t.classList.add("hidden");
    const n = document.getElementById("membership-countdown");
    n && (n.innerText = e),
        (countdownInterval = setInterval(() => {
            e--,
                n && (n.innerText = e),
                e <= 0 &&
                (clearInterval(countdownInterval),
                    t.classList.remove("hidden"),
                    r("membership-error-otp", "OTP expired. Please click Resend OTP."));
        }, 1e3));
}
async function handleOtpSubmit(e) {
    e.preventDefault(), i();
    const t = document.getElementById("membership-otp-code").value.trim();
    if (!t || 6 !== t.length) return void r("membership-error-otp", "Please enter a valid 6-digit OTP.");
    const n = document.getElementById("membership-verify-otp-btn");
    (n.disabled = !0), n.classList.add("btn-loading");
    try {
        const e = document.getElementById("membership-reg-form").getAttribute("data-proxy-url"),
            o = await fetch(`${e}/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentEmail, otpCode: t }),
            }),
            a = await o.json();
        a.success
            ? (c(a.message),
                clearInterval(countdownInterval),
                document.getElementById("membership-otp-form").classList.add("hidden"),
                document.getElementById("membership-resend-otp-btn").classList.add("hidden"),
                document.getElementById("membership-timer-display").classList.add("hidden"),
                (n.innerText = "Redirecting..."),
                (window.location.href = "/account/login"))
            : r("membership-error-otp", a.message);
    } catch (e) {
        console.error("Verify Error:", e), r("membership-error-otp", "Server error during verification.");
    } finally {
        (n.disabled = !1), n.classList.remove("btn-loading");
    }
}
async function handleResendOtp() {
    i();
    const e = document.getElementById("membership-resend-otp-btn");
    (e.disabled = !0), e.classList.add("btn-loading");
    try {
        const t = document.getElementById("membership-reg-form").getAttribute("data-proxy-url"),
            n = await fetch(`${t}/resend`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: currentEmail }),
            }),
            o = await n.json();
        o.success ? (c(o.message), (document.getElementById("membership-otp-code").value = ""), m()) : u(o.message);
    } catch (t) {
        console.error("Resend Error:", t), u("Server error. Please try again or contact support.");
    } finally {
        (e.disabled = !1), e.classList.remove("btn-loading");
    }
}
