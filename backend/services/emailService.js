const nodemailer = require('nodemailer');

const sendEmailNotification = async (contactData) => {
  try {
    // Create a transporter using your email service provider
    // Note: For Gmail, use an 'App Password' instead of your actual password
    const transporter = nodemailer.createTransport({
      service: 'gmail', // or use host/port for custom SMTP
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Email options
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL, // The email receiving notifications
      subject: `New Portfolio Contact: ${contactData.name}`,
      html: `
        <h2>New Message from Portfolio Website</h2>
        <p><strong>Name:</strong> ${contactData.name}</p>
        <p><strong>Email:</strong> ${contactData.email}</p>
        <br />
        <h3>Message:</h3>
        <p>${contactData.message}</p>
      `,
    };

    // Send email
    const info = await transporter.sendMail(mailOptions);
    console.log('Notification email sent: ' + info.response);
    return true;
  } catch (error) {
    console.error('Email sending failed:', error);
    return false;
  }
};

module.exports = { sendEmailNotification };
