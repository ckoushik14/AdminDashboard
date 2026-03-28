import nodemailer from "nodemailer";

const sendMail = async (to, text) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS
      }
    });

    await transporter.sendMail({
      from: process.env.EMAIL,
      to,
      subject: "Account Details",
      text
    });

    console.log("mail sent");
  } catch (err) {
    console.log("mail error", err);
  }
};

export default sendMail;