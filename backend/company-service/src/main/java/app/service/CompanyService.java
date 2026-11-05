
package app.service;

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

    public Company createCompany(Long authUserId, String name, String phone, String address) {
        Company company = new Company(authUserId, name, phone, address);
        return companyRepository.save(company);
    }

    public Optional<Company> getCompanyByAuthUserId(Long authUserId) {
        return companyRepository.findByAuthUserId(authUserId);
    }

    public Optional<Company> updateCompany(
        Long authUserId, String name, String phone, String address) {

        Optional<Company> optionalCompany =
                companyRepository.findByAuthUserId(authUserId);

        if (optionalCompany.isEmpty()) {
            return Optional.empty();
        }

        Company company = optionalCompany.get();

        company.setName(name);
        company.setPhone(phone);
        company.setAddress(address);

        return Optional.of(companyRepository.save(company));
    }
}
