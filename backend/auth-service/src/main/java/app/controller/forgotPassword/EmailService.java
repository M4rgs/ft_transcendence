package app.controller.forgotPassword;


import org.springframework.stereotype.Service;

import jakarta.mail.internet.MimeMessage;

import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;


import jakarta.mail.MessagingException;


@Service 
public class EmailService {

    private  final JavaMailSender javaMailSender;

    public EmailService ( JavaMailSender javaMailSender){

        this.javaMailSender = javaMailSender;
    }

    public void sendVerifictionEmail(String email, String verifictionCode) throws MessagingException {


        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper =
                new MimeMessageHelper(message, true, "UTF-8");

        helper.setTo(email);
        helper.setSubject("Reset your Moqaf password");

            String html = """
                <!DOCTYPE html>
                <html lang="en">
                <body style="margin:0;padding:0;background:#f2f5f9;
                            font-family:Arial,Helvetica,sans-serif;color:#183C2B;">
                <div style="max-width:560px;margin:30px auto;background:#ffffff;
                            border-radius:14px;overflow:hidden;
                            border:1px solid #e5eae7;">

                    <div style="padding:28px 20px;text-align:center;
                                background:#ffffff;">
                    <h1 style="margin:0;font-size:30px;color:#183C2B;">
                        Moqaf
                    </h1>
                    <p style="margin:8px 0 0;color:#64756a;font-size:14px;">
                        Your Safety, Our Priority
                    </p>
                    </div>

                    <div style="padding:32px 24px;text-align:center;
                                background:#E6F6E8;">
                    <h2 style="margin:0 0 16px;font-size:25px;
                                color:#183C2B;">
                        Reset Your Password
                    </h2>
                    <p style="margin:0;line-height:1.7;font-size:15px;">
                        We received a request to reset your password.
                        Use the verification code below to continue.
                    </p>
                    </div>

                    <div style="padding:32px 24px;text-align:center;">
                    <p style="margin:0 0 14px;color:#52665a;font-size:14px;">
                        YOUR VERIFICATION CODE
                    </p>

                    <div style="padding:20px 12px;background:#f0f8f1;
                                border:1px solid #d3e8d7;border-radius:10px;">
                        <span style="font-size:34px;font-weight:bold;
                                    letter-spacing:8px;color:#183C2B;">
                        %s
                        </span>
                    </div>

                    <p style="margin:22px 0 10px;color:#52665a;
                                font-size:14px;line-height:1.6;">
                        This code expires soon. Enter it in the password
                        reset page to verify your request.
                    </p>

                    <p style="margin:20px 0 0;color:#6c756f;
                                font-size:13px;line-height:1.7;">
                        If you did not request this change, ignore this email.
                        Never share your verification code with anyone.
                    </p>

                    <hr style="margin:28px 0;border:0;
                                border-top:1px solid #e5eae7;">

                    <p style="margin:0;text-align:left;line-height:1.7;">
                        Best regards,<br>
                        <strong>The Moqaf Team</strong>
                    </p>
                    </div>

                    <div style="padding:20px;text-align:center;
                                background:#f5faf6;color:#718076;font-size:12px;">
                    Moqaf — Secure. Simple. Always with you.
                    </div>
                </div>
                </body>
                </html>
                """.formatted(verifictionCode);

            helper.setText(html, true);

            javaMailSender.send(message);
    }


    public void sendOtpEmail(String email, String verifictionCode) throws MessagingException {


        MimeMessage message = javaMailSender.createMimeMessage();
        MimeMessageHelper helper =
                new MimeMessageHelper(message, true, "UTF-8");

        helper.setTo(email);
        helper.setSubject("Verify your email address");

            String html = """
                <!DOCTYPE html>
                <html lang="en">
                <body style="margin:0;padding:0;background:#f2f5f9;
                            font-family:Arial,Helvetica,sans-serif;color:#183C2B;">
                <div style="max-width:560px;margin:30px auto;background:#ffffff;
                            border-radius:14px;overflow:hidden;
                            border:1px solid #e5eae7;">

                    <div style="padding:28px 20px;text-align:center;
                                background:#ffffff;">
                        <h1 style="margin:0;font-size:30px;color:#183C2B;">
                            Moqaf
                        </h1>
                    </div>

                    <div style="padding:32px 24px;text-align:center;
                                background:#E6F6E8;">
                        <h2 style="margin:0 0 16px;font-size:25px;
                                    color:#183C2B;">
                            Verify your email
                        </h2>
                        <p style="margin:0;line-height:1.7;font-size:15px;">
                            We received a request to verify your email address.
                            Use the verification code below to complete your registration.
                        </p>
                    </div>

                    <div style="padding:32px 24px;text-align:center;">
                    <p style="margin:0 0 14px;color:#52665a;font-size:14px;">
                        YOUR VERIFICATION CODE
                    </p>

                    <div style="padding:20px 12px;background:#f0f8f1;
                                border:1px solid #d3e8d7;border-radius:10px;">
                        <span style="font-size:34px;font-weight:bold;
                                    letter-spacing:8px;color:#183C2B;">
                        %s
                        </span>
                    </div>

                    <p style="margin:22px 0 10px;color:#52665a;
                                font-size:14px;line-height:1.6;">
                        This code expires soon. Enter it in the verification
                        page to verify your request.
                    </p>

                    <p style="margin:20px 0 0;color:#6c756f;
                                font-size:13px;line-height:1.7;">
                        If you did not request this, ignore this email.
                        Never share your verification code with anyone.
                    </p>

                    <hr style="margin:28px 0;border:0;
                                border-top:1px solid #e5eae7;">

                    <p style="margin:0;text-align:left;line-height:1.7;">
                        Best regards,<br>
                        <strong>The Moqaf Team</strong>
                    </p>
                    </div>

                    <div style="padding:20px;text-align:center;
                                background:#f5faf6;color:#718076;font-size:12px;">
                    Moqaf — Secure. Simple. Always with you.
                    </div>
                </div>
                </body>
                </html>
                """.formatted(verifictionCode);

            helper.setText(html, true);
            
            javaMailSender.send(message);
    }
    
}
