
package app.controller;

import app.dto.CompanyRequest;
import app.dto.CompanyResponse;
import app.entity.Company;
import app.service.CompanyService;
import app.service.JwtService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/company")
public class CompanyController {

    private final CompanyService companyService;
    private final JwtService jwtService;

    public CompanyController(
            CompanyService companyService,
            JwtService jwtService) {
        this.companyService = companyService;
        this.jwtService = jwtService;
    }

    // Get the authenticated company's profile
    @GetMapping("/profile/me")
    public ResponseEntity<?> getMyCompany(
            @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Long userId = Long.parseLong(jwtService.getUserId(token));

        return companyService.getCompanyById(userId)
                .map(company -> ResponseEntity.ok(new CompanyResponse(company)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Create a profile for the authenticated company
    @PostMapping("/profile/me")
    public ResponseEntity<CompanyResponse> createMyCompany(
            @CookieValue(value = "SESSION", required = false) String token,
            @Valid @RequestBody CompanyRequest request) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Long userId = Long.parseLong(jwtService.getUserId(token));

        if (companyService.getCompanyById(userId).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).build();
        }

        Company company = companyService.createCompany(userId, request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new CompanyResponse(company));
    }

    // Update the authenticated company's profile
    @PutMapping("/profile/me")
    public ResponseEntity<CompanyResponse> updateMyCompany(
            @CookieValue(value = "SESSION", required = false) String token,
            @Valid @RequestBody CompanyRequest request) {

        if (token == null || !jwtService.isValidateJwt(token)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        if (!"company".equals(jwtService.getRole(token))) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }

        Long userId = Long.parseLong(jwtService.getUserId(token));

        return companyService.updateCompany(userId, request)
                .map(company -> ResponseEntity.ok(new CompanyResponse(company)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Internal initialization called by Auth Service during registration
    @PostMapping("/initialize/{id}")
    public ResponseEntity<String> initializeCompany(
            @PathVariable Long id,
            @Valid @RequestBody CompanyRequest request) {

        return companyService.initializeCompany(id, request)
                .map(company -> ResponseEntity
                        .status(HttpStatus.CREATED)
                        .body("Initialized"))
                .orElseGet(() -> ResponseEntity.ok("Already initialized"));
    }
}
