package com.moqaf.customer.dto.Request;


public  record InitializeCustomerRequest(Long id, 
    String firstName,
    String lastName,
    String phonenumber,
    String email
) {


}
