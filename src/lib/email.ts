import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

const FROM = process.env.EMAIL_FROM || "Vested Capital <noreply@vestedcapital.com>";

export async function sendPasswordResetEmail(email: string, resetLink: string, name: string) {
  const html = `
    <!DOCTYPE html>
    <html>
    <body style="background:#020d0f;color:#fff;font-family:Inter,sans-serif;padding:40px 20px;">
      <div style="max-width:600px;margin:0 auto;background:#071e24;border-radius:16px;padding:40px;border:1px solid #00d4aa33;">
        <div style="text-align:center;margin-bottom:32px;">
          <span style="color:#00d4aa;font-size:24px;font-weight:700;letter-spacing:2px;">VESTED CAPITAL</span>
        </div>
        <h2 style="color:#00d4aa;margin-bottom:16px;">Reset Your Password</h2>
        <p style="color:#a0b4b8;margin-bottom:24px;">Hi ${name},</p>
        <p style="color:#a0b4b8;margin-bottom:24px;">
          We received a request to reset your password. Click the button below to set a new password. This link expires in 1 hour.
        </p>
        <div style="text-align:center;margin:32px 0;">
          <a href="${resetLink}" style="background:linear-gradient(135deg,#00d4aa,#0094ff);color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:600;font-size:16px;">
            Reset Password
          </a>
        </div>
        <p style="color:#506a6f;font-size:14px;">If you didn't request this, you can safely ignore this email.</p>
        <hr style="border-color:#00d4aa22;margin:32px 0;" />
        <p style="color:#506a6f;font-size:12px;text-align:center;">
          © 2026 Vested Capital Investments. All rights reserved.
        </p>
      </div>
    </body>
    </html>
  `;

  try {
    await transporter.sendMail({
      from: FROM,
      to: email,
      subject: "Reset Your Vested Capital Password",
      html,
    });
    return { success: true };
  } catch (err) {
    console.error("Email send error:", err);
    return { success: false, error: err };
  }
}
