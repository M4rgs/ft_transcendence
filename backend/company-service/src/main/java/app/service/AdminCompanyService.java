package app.service;

import app.dto.AdminCompanyResponse;
import app.dto.CompanyBatchResponse;
import app.dto.CompanyPageResponse;
import app.entity.Company;
import app.repository.CompanyRepository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class AdminCompanyService {

    private final CompanyRepository companyRepository;

    public AdminCompanyService(CompanyRepository companyRepository) {
        this.companyRepository = companyRepository;
    }

    public CompanyPageResponse getCompanies(int page, int size) {
        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by(Sort.Direction.DESC, "createdAt")
        );

        Page<Company> companyPage = companyRepository.findAll(pageable);

        List<AdminCompanyResponse> companies = companyPage.getContent()
                .stream()
                .map(AdminCompanyResponse::new)
                .toList();

        return new CompanyPageResponse(
                companies,
                companyPage.getTotalElements(),
                companyPage.getTotalPages(),
                companyPage.getNumber(),
                companyPage.getSize()
        );
    }

    public CompanyBatchResponse getCompaniesByUserIds(List<Long> userIds) {
        Set<Long> requestedIds = new LinkedHashSet<>(userIds);

        List<Company> foundCompanies =
                companyRepository.findAllById(requestedIds);

        Map<Long, Company> companiesById = foundCompanies.stream()
                .collect(Collectors.toMap(
                        Company::getId,
                        Function.identity()
                ));

        List<AdminCompanyResponse> companies = new ArrayList<>();
        List<Long> notFoundUserIds = new ArrayList<>();

        for (Long userId : requestedIds) {
            Company company = companiesById.get(userId);

            if (company != null) {
                companies.add(new AdminCompanyResponse(company));
            } else {
                notFoundUserIds.add(userId);
            }
        }

        return new CompanyBatchResponse(companies, notFoundUserIds);
    }
}