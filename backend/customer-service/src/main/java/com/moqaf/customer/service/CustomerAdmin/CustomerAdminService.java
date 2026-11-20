package com.moqaf.customer.service.CustomerAdmin;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;

import com.moqaf.customer.dto.Response.CustomerAdminBatchResponse;
import com.moqaf.customer.dto.Response.CustomerAdminResponse;
import com.moqaf.customer.dto.Response.CustomerBatchRequest;
import com.moqaf.customer.dto.Response.CustomerPageResponse;
import com.moqaf.customer.dto.Response.CustomerProfileResponse;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.service.Customer.CustomerProfileService;

import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;

import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;  
import java.util.Map;

@Service
@RequiredArgsConstructor  
public class CustomerAdminService {

    private final CustomerRepository customerRepository;
    private final CustomerProfileService customerProfileService;

    @Transactional(readOnly = true)
    public CustomerPageResponse getCustomers(int page, int size) {

        Page<Customer> customerPage = customerRepository.findAll(PageRequest.of(page, size));


        List<CustomerAdminResponse> customers = customerPage.getContent().stream().map(this::getAdminCustomerProfile).toList();


        return new CustomerPageResponse(customers, customerPage.getNumber(), customerPage.getSize(), customerPage.getTotalElements(), customerPage.getTotalPages());
    }

    @Transactional(readOnly = true)
    public CustomerAdminBatchResponse getCustomersBatch(List<Long> userIds){

        List<Long> requestedIds = userIds.stream().distinct().toList();

        List<Customer> foundCustomers = customerRepository.findAllById(requestedIds);

        Map<Long, Customer> customerById = foundCustomers.stream().collect(Collectors.toMap(Customer::getCustomerId, Function.identity()));

        List<CustomerAdminResponse> customers = requestedIds.stream().map(customerById::get).filter(java.util.Objects::nonNull).map(this::getAdminCustomerProfile).toList();

        List<Long> NotFoundUsersIds = requestedIds.stream().filter(id -> !customerById.containsKey(id)).toList();

        return new CustomerAdminBatchResponse(customers, NotFoundUsersIds);
    }

    private CustomerAdminResponse getAdminCustomerProfile(Customer customer) {

        Long userId = customer.getCustomerId();

        CustomerProfileResponse profile = customerProfileService.getProfile(userId);

        return new CustomerAdminResponse(userId, profile.personalInfo(), profile.addresses(), profile.preferences(), profile.stats(), profile.profileCompletion());
    }
}
