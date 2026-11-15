package app.service;

import app.dto.CompanyRequest;
import app.entity.Company;
import app.repository.CompanyRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;

    public CompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    public Company createCompany(Long userId, CompanyRequest request) {
        Company company = new Company(
            userId,
            request.getName(),
            request.getType(),
            request.getPhone(),
            request.getLocation(),
            request.getSize()
        );
 
        return companyRepository.save(company);
    }

    public Optional<Company> initializeCompany(Long userId, CompanyRequest request) {
        if (companyRepository.existsById(userId)) {
            return Optional.empty();
        }

        return Optional.of(createCompany(userId, request));
    }

    public Optional<Company> getCompanyById(Long userId) {
        return companyRepository.findById(userId);
    }

    public Optional<Company> updateCompany(Long userId, CompanyRequest request) {
        return companyRepository.findById(userId).map(company -> {
            company.setName(request.getName());
            company.setType(request.getType());
            company.setPhone(request.getPhone());
            company.setLocation(request.getLocation());
            company.setSize(request.getSize());

            return companyRepository.save(company);
        });
    }
}