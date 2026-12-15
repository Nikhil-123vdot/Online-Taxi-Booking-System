const nodemailer = require('nodemailer');

// ── Email (Nodemailer) ──────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS   // Gmail App Password (not your login password)
  }
});

const sendEmail = async ({ to, subject, html }) => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log('[Email] Skipped — EMAIL_USER/EMAIL_PASS not set in .env');
    return;
  }
  try {
    await transporter.sendMail({ from: `"CabGo" <${process.env.EMAIL_USER}>`, to, subject, html });
    console.log(`[Email] Sent to ${to}`);
  } catch (err) {
    console.error('[Email] Failed:', err.message);
  }
};

// ── SMS (Twilio) ────────────────────────────────────────────────────
const sendSMS = async ({ to, body }) => {
  if (!process.env.TWILIO_SID || !process.env.TWILIO_TOKEN || !process.env.TWILIO_FROM) {
    console.log('[SMS] Skipped — Twilio credentials not set in .env');
    return;
  }
  try {
    const client = require('twilio')(process.env.TWILIO_SID, process.env.TWILIO_TOKEN);
    await client.messages.create({ from: process.env.TWILIO_FROM, to, body });
    console.log(`[SMS] Sent to ${to}`);
  } catch (err) {
    console.error('[SMS] Failed:', err.message);
  }
};

// ── Ride Booked Notification ────────────────────────────────────────
const sendRideBookedNotification = async ({ email, phone, name, pickup, dropoff, fare, rideId }) => {
  const subject = '🚖 Your CabGo Ride is Confirmed!';
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;border:1px solid #eee;border-radius:10px;overflow:hidden">
      <div style="background:#6c3fc5;padding:20px;text-align:center">
        <h1 style="color:#fff;margin:0">🚕 CabGo</h1>
      </div>
      <div style="padding:24px">
        <h2 style="color:#333">Ride Confirmed, ${name}!</h2>
        <p style="color:#555">Your ride has been booked successfully. Here are your details:</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr><td style="padding:8px;background:#f9f9f9;font-weight:bold">Booking ID</td><td style="padding:8px">#${rideId}</td></tr>
          <tr><td style="padding:8px;background:#f9f9f9;font-weight:bold">Pickup</td><td style="padding:8px">${pickup}</td></tr>
          <tr><td style="padding:8px;background:#f9f9f9;font-weight:bold">Drop-off</td><td style="padding:8px">${dropoff}</td></tr>
          <tr><td style="padding:8px;background:#f9f9f9;font-weight:bold">Estimated Fare</td><td style="padding:8px;color:#6c3fc5;font-weight:bold">$${fare}</td></tr>
        </table>
        <p style="color:#888;font-size:13px">A driver will be assigned shortly. Thank you for choosing CabGo!</p>
      </div>
    </div>
  `;

  const smsBody = `CabGo: Ride confirmed! 🚖\nPickup: ${pickup}\nDrop: ${dropoff}\nFare: $${fare}\nBooking ID: #${rideId}`;

  await Promise.all([
    email ? sendEmail({ to: email, subject, html }) : Promise.resolve(),
    phone ? sendSMS({ to: phone, body: smsBody }) : Promise.resolve()
  ]);
};

module.exports = { sendEmail, sendSMS, sendRideBookedNotification };
