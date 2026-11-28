package app.controller;

import app.dto.CompanyBatchRequest;
import app.dto.CompanyBatchResponse;
import app.dto.CompanyPageResponse;
import app.service.AdminCompanyService;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/company/admin/companies")
public class AdminCompanyController {

    private final AdminCompanyService adminCompanyService;

    public AdminCompanyController(AdminCompanyService adminCompanyService) {
        this.adminCompanyService = adminCompanyService;
    }

    @GetMapping
    public ResponseEntity<CompanyPageResponse> getCompanies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        if (page < 0 || size < 1 || size > 100) {
            return ResponseEntity.badRequest().build();
        }

        return ResponseEntity.ok(
                adminCompanyService.getCompanies(page, size)
        );
    }

    @PostMapping("/by-user-ids")
    public ResponseEntity<CompanyBatchResponse> getCompaniesByUserIds(
            @Valid @RequestBody CompanyBatchRequest request
    ) {
        return ResponseEntity.ok(
                adminCompanyService.getCompaniesByUserIds(request.userIds())
        );
    }
}