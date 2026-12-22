import transporter from "../config/mailer.config.js";

export const sendOtpEmail = async (toEmail, toName, otp) => {
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px;">
      <h2 style="color: #1a1a1a;">Verify Your Email</h2>
      <p style="color: #555; font-size: 15px;">
        Hi ${toName || ""}, use the code below to verify your account on VSB Auction House.
      </p>
      <div style="background: #f4f4f4; border-radius: 8px; padding: 16px; text-align: center; margin: 24px 0;">
        <span style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #1a1a1a;">${otp}</span>
      </div>
      <p style="color: #888; font-size: 13px;">
        This code will expire in 10 minutes. If you didn't request this, ignore this email.
      </p>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"${process.env.SENDER_NAME}" <${process.env.SENDER_EMAIL}>`,
    to: toEmail,
    subject: "Your VSB Auction House Verification Code",
    html: htmlContent,
  });

  return info;
};


export const generateOtp = () => {
  // return 123456
  return Math.floor(100000 + Math.random() * 900000);
};