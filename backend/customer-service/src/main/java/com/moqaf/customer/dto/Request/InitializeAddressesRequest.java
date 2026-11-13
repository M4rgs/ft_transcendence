package com.moqaf.customer.dto.Request;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record InitializeAddressesRequest(
    @NotEmpty 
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