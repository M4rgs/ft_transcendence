package app.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth/oauth2")
public class OAuth2Controller {

    @GetMapping("/start/{provider}")
    public void startOAuth( @PathVariable String provider, @RequestParam String role, HttpServletRequest request, HttpServletResponse response )
         throws Exception {

        if (!role.equals("customer") &&
            !role.equals("worker") &&
            !role.equals("company")) {

            response.sendError(400, "Invalid role");
            return;
        }

        if (!provider.equals("google") &&
            !provider.equals("intra")) {

            response.sendError(400, "Invalid provider");
            return;
        }

        request.getSession().setAttribute("ROLE", role);

        response.sendRedirect("/oauth2/authorization/" + provider);
    }
}