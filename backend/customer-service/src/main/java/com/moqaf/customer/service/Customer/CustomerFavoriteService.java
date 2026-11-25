package com.moqaf.customer.service.Customer;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import com.moqaf.customer.repository.CustomerFavoriteRepository;
import com.moqaf.customer.repository.CustomerRepository;
import com.moqaf.customer.dto.Response.CustomerFavoritesResponse;
import com.moqaf.customer.dto.Response.FavoriteWorkerResponse;
import com.moqaf.customer.entity.Customer.Customer;
import com.moqaf.customer.entity.Customer.CustomerFavorite;
import com.moqaf.customer.service.Client.WorkerServiceClient;

import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.util.List;


@Service
@RequiredArgsConstructor
public class CustomerFavoriteService {
    private final WorkerServiceClient workerServiceClient;
    private final CustomerFavoriteRepository customerFavoriteRepository;
    private final CustomerRepository customerRepository;

    @Transactional 
    public void addFavorite(Long customerId, Long workerId) {

        Customer customer = customerRepository.findById(customerId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, 
                "Customer not found"));
        
        Object worker = workerServiceClient.getWorkerById(workerId);

        if (worker == null) {
            throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Worker not found"
            );
        }

        if (customerFavoriteRepository.existsByCustomer_CustomerIdAndWorkerId(customerId, workerId)) {
            throw new ResponseStatusException(
                HttpStatus.CONFLICT, 
                "Worker is already in your favorites");
        }

        CustomerFavorite favorite = new CustomerFavorite();
        favorite.setCustomer(customer);
        favorite.setWorkerId(workerId);

        customerFavoriteRepository.save(favorite);
    }


    @Transactional 
    public void removeFavorite(Long customerId, Long workerId) {

        customerFavoriteRepository
            .deleteByCustomer_CustomerIdAndWorkerId(customerId, workerId);
    }



    @Transactional(readOnly = true)
    public CustomerFavoritesResponse getFavorites(Long customerId) {

        List<CustomerFavorite> favoriteRecords =
            customerFavoriteRepository.findAllByCustomer_CustomerId(customerId);

        List<FavoriteWorkerResponse> favorites = favoriteRecords.stream()
            .map(favorite -> {

                Object worker = workerServiceClient.getWorkerById(
                    favorite.getWorkerId()
                );

                return new FavoriteWorkerResponse(
                    favorite.getFavoriteId(),
                    customerId,
                    favorite.getWorkerId(),
                    favorite.getCreatedAt(),
                    worker
                );
            })
            .toList();

        return new CustomerFavoritesResponse(
            favorites,
            favorites.size()
        );
    }
}
