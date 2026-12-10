
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is not configured");
}

export const resend = new Resend(apiKey);

export async function sendPasswordResetEmail(
  email: string,
  resetUrl: string,
) {
  const { data, error } = await resend.emails.send({
    from: "PHARMIX <onboarding@resend.dev>",
    to: email,
    subject: "Reset your PHARMIX password",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h2>PHARMIX Password Reset</h2>

        <p>We received a request to reset your PHARMIX account password.</p>

        <p>Click the button below to reset your password:</p>

        <a
          href="${resetUrl}"
          style="display: inline-block; padding: 12px 20px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px;"
        >
          Reset Password
        </a>

        <p>This link expires in 15 minutes and can only be used once.</p>

        <p>If you did not request this, you can safely ignore this email.</p>

        <p>PHARMIX Support</p>
      </div>
    `,
  });

  if (error) {
    console.error("Password reset email error:", error);
    throw new Error("Failed to send password reset email");
  }

  return data;
}
