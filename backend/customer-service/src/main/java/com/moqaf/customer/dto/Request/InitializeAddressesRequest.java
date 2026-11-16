package com.moqaf.customer.dto.Request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public record InitializeAddressesRequest(
    @NotEmpty(message = "Addresses cannot be empty")
    @Size(max = 3, message = "You can initialize a maximum of 3 addresses")
    List<@Valid AddressRequest> addresses
) {
     public record AddressRequest(
       @NotBlank  String label,
       @NotBlank  String city,
        String neighborhood,
        String street,
        boolean isDefault
    ) {}

} 