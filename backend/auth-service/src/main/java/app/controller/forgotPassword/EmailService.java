package app.controller.forgotPassword;


import org.springframework.stereotype.Service;
import org.springframework.mail.javamail.JavaMailSender;
import  org.springframework.mail.SimpleMailMessage;

@Service 
public class EmailService {

    private  final JavaMailSender javaMailSender;

    public EmailService ( JavaMailSender javaMailSender){

        this.javaMailSender = javaMailSender;
    }

    public void sendVerifictionEmail(String email, String verifictionCode){

        SimpleMailMessage message = new SimpleMailMessage();

        message.setTo(email);
        message.setSubject("Reset your password");
        message.setText(
            "Hello,\n\n" +
            "You requested to reset your password.\n\n" +
            verifictionCode +
            "\n\n" +
            "This verifiction code will expire soon.\n\n" +
            "If you did not request this, ignore this email."
        );

        javaMailSender.send(message);
    }
}
