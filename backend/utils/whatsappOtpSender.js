const WALOOPS_OTP_BASE = "https://app.waloops.com/api/otp";

// Normalize Indian / E.164-ish numbers for WALoops (digits + country code, no +)
const normalizePhoneForWhatsApp = (phone) => {
  const digits = String(phone).replace(/\D/g, "");

  // 10-digit Indian mobile → prepend country code 91
  if (digits.length === 10) {
    return `91${digits}`;
  }

  // Already includes country code (e.g. 9198XXXXXXXX)
  return digits;
};

const getWaloopsHeaders = () => {
  if (!process.env.WALOOPS_API_KEY) {
    throw new Error("WALOOPS_API_KEY is not set");
  }

  const siteUrl =
    process.env.WALOOPS_SITE_URL || process.env.FRONTEND_URL || "";

  if (!siteUrl) {
    throw new Error("WALOOPS_SITE_URL or FRONTEND_URL is not set");
  }

  return {
    accept: "application/json",
    "content-type": "application/json",
    "X-API-Key": process.env.WALOOPS_API_KEY,
    "X-Site-Url": siteUrl,
  };
};

// Ask WALoops to generate + send a 6-digit OTP on WhatsApp
const sendWhatsappOtp = async (phone) => {
  try {
    const normalizedPhone = normalizePhoneForWhatsApp(phone);

    if (normalizedPhone.length < 10 || normalizedPhone.length > 15) {
      throw new Error("Invalid phone number for WhatsApp OTP");
    }

    const response = await fetch(`${WALOOPS_OTP_BASE}/send.php`, {
      method: "POST",
      headers: getWaloopsHeaders(),
      body: JSON.stringify({
        phone: normalizedPhone,
        purpose: "login",
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || data?.success === false) {
      console.error("WALoops send OTP error:", data);
      const error = new Error(
        data?.error || data?.message || "Failed to send WhatsApp OTP"
      );
      error.statusCode = response.status;
      error.payload = data;
      throw error;
    }

    console.log("WhatsApp OTP sent successfully!", data);
    return data;
  } catch (error) {
    console.error("WhatsApp OTP send error:", error.message);
    throw error;
  }
};

// Ask WALoops to verify the code the user typed
const verifyWhatsappOtp = async (phone, code) => {
  try {
    const normalizedPhone = normalizePhoneForWhatsApp(phone);

    const response = await fetch(`${WALOOPS_OTP_BASE}/verify.php`, {
      method: "POST",
      headers: getWaloopsHeaders(),
      body: JSON.stringify({
        phone: normalizedPhone,
        code,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok && data?.verified !== true) {
      console.error("WALoops verify OTP error:", data);
      return {
        verified: false,
        statusCode: response.status,
        error:
          data?.error || data?.message || "Failed to verify WhatsApp OTP",
      };
    }

    return {
      verified: data?.verified === true,
      statusCode: response.status,
      error: data?.error || data?.message || null,
    };
  } catch (error) {
    console.error("WhatsApp OTP verify error:", error.message);
    throw new Error(error.message || "Failed to verify WhatsApp OTP");
  }
};

export default sendWhatsappOtp;
export { sendWhatsappOtp, verifyWhatsappOtp, normalizePhoneForWhatsApp };
