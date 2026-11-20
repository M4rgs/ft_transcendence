package com.moqaf.customer.dto.Response;

import java.util.List;

public record CustomerAdminResponse(
    Long userId,
    CustomerProfileResponse.PersonalInfo personalInfo,
    List<CustomerProfileResponse.AddressInfo> addresses,
    CustomerProfileResponse.PreferencesInfo preferencesInfo,
    CustomerProfileResponse.StatsInfo statsInfo,
    int profileCompletion

)
 {
    
}
