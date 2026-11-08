package app.controller;

import app.dto.CompanyRequest;
import app.dto.CompanyResponse;
import app.entity.Company;
import app.service.CompanyService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @PostMapping("/profile")
    @ResponseStatus(HttpStatus.CREATED)
    public CompanyResponse createCompany(
            @Valid @RequestBody CompanyRequest request) {

        Company company = companyService.createCompany(
                request.getAuthUserId(),
                request.getName(),
                request.getPhone(),
                request.getAddress()
        );

        return new CompanyResponse(company);
    }

    @GetMapping("/profile")
    public ResponseEntity<CompanyResponse> getCompany(
            @RequestParam Long authUserId) {
            
        return companyService.getCompanyByAuthUserId(authUserId)
                .map(company -> ResponseEntity.ok(new CompanyResponse(company)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PutMapping("/profile")
    public ResponseEntity<CompanyResponse> updateCompany(
            @RequestParam Long authUserId,
            @Valid @RequestBody CompanyRequest request) {
            
        return companyService.updateCompany(
                authUserId,
                request.getName(),
                request.getPhone(),
                request.getAddress()
        )
        .map(company -> ResponseEntity.ok(new CompanyResponse(company)))
        .orElseGet(() -> ResponseEntity.notFound().build());
    }
}
