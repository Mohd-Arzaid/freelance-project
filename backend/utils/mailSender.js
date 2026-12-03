// Sends a transactional email via Brevo SMTP API (same pattern as StudyNotion)
const mailSender = async (email, title, body) => {
  try {
    if (!process.env.BREVO_API_KEY) {
      throw new Error("BREVO_API_KEY is not set");
    }

    if (!process.env.MAIL_USER) {
      throw new Error("MAIL_USER is not set");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": process.env.BREVO_API_KEY,
      },
      body: JSON.stringify({
        sender: {
          name: process.env.MAIL_SENDER_NAME || "Arzaid Elite Non Veg Project",
          email: process.env.MAIL_USER,
        },
        to: [{ email }],
        subject: title,
        htmlContent: body,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Brevo email error:", data);
      throw new Error(data?.message || "Failed to send email");
    }

    console.log("Email sent successfully!", data);
    return data;
  } catch (error) {
    console.error("Mail sender error:", error.message);
    throw new Error(error.message || "Failed to send email");
  }
};

export default mailSender;
