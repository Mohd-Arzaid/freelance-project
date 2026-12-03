// HTML email body for login / signup OTP (Arzaid Elite Non Veg Project)
const otpEmailTemplate = (otp) => {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>OTP Verification</title>
  <style>
    body {
      background-color: #ffffff;
      font-family: Arial, sans-serif;
      font-size: 16px;
      line-height: 1.4;
      color: #333333;
      margin: 0;
      padding: 0;
    }

    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
      text-align: center;
    }

    .message {
      font-size: 18px;
      font-weight: bold;
      margin-bottom: 20px;
    }

    .body {
      font-size: 16px;
      margin-bottom: 20px;
    }

    .highlight {
      font-weight: bold;
      letter-spacing: 4px;
      font-size: 28px;
    }

    .support {
      font-size: 14px;
      color: #999999;
      margin-top: 20px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="message">Arzaid Elite Non Veg Project — OTP Verification</div>
    <div class="body">
      <p>Dear User,</p>
      <p>Use the following OTP to verify your account and continue:</p>
      <h2 class="highlight">${otp}</h2>
      <p>This OTP is valid for 5 minutes. If you did not request this, you can ignore this email.</p>
    </div>
    <div class="support">Need help? Reply to this email or contact Arzaid Elite Non Veg Project support.</div>
  </div>
</body>
</html>`;
};

export default otpEmailTemplate;
