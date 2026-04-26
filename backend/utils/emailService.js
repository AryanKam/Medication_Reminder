const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendMissedDoseAlert = async (caregiverEmail, elderlyName, medicationName, scheduledTime) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: caregiverEmail,
        subject: `Missed Medication Alert: ${elderlyName}`,
        html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <h2 style="color: #c0392b;">Missed Dose Alert</h2>
                <p>Hello,</p>
                <p>
                    This is an automated alert to inform you that <strong>${elderlyName}</strong>
                    missed a scheduled medication dose.
                </p>
                <p>
                    <strong>Medication:</strong> ${medicationName}<br/>
                    <strong>Scheduled Time:</strong> ${scheduledTime}
                </p>
                <p>Please check in with them as soon as possible.</p>
                <p>Smart Medication Reminder System</p>
            </div>
        `,
    };

    await transporter.sendMail(mailOptions);
};

module.exports = {
    sendMissedDoseAlert,
};
