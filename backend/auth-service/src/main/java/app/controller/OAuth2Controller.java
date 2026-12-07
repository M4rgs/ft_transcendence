package app.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import org.springframework.beans.factory.annotation.Value;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth/oauth2")
public class OAuth2Controller {

    @Value("${PUBLIC_BASE_URL}")
    private String publicbaseurl;

    @GetMapping("/start/{provider}")
    public void startOAuth( @PathVariable String provider, @RequestParam(required = false) String role, HttpServletRequest request, HttpServletResponse response )
         throws Exception {
             
        if (!provider.equals("google") && !provider.equals("intra")) {

            response.sendError(400, "Invalid provider");
            return;
        }

        if (role != null &&
            !role.isBlank() &&
            !role.equals("customer") &&
            !role.equals("worker") &&
            !role.equals("company")) {
            
            response.sendError(400, "Invalid role");
            return;
        }


        HttpSession session  = request.getSession();

        session.removeAttribute("ROLE");
        session.removeAttribute("OAUTH_FLOW");
        session.removeAttribute("OAUTH_SIGNUP");

        if (role == null || role.isBlank()){

            session.setAttribute("OAUTH_FLOW", "LOGIN");
        }else {

            session.setAttribute("OAUTH_FLOW", "SIGNUP");
            session.setAttribute("ROLE", role);
        }


        response.sendRedirect(publicbaseurl + "/api/auth/oauth2/authorization/" + provider);
    }

    @GetMapping("/pending")
    public ResponseEntity<?> pending(HttpSession session) {
        Object data = session.getAttribute("OAUTH_SIGNUP");
        if (data == null) 
            return ResponseEntity.status(404).build();
        return ResponseEntity.ok(data);
    }
}