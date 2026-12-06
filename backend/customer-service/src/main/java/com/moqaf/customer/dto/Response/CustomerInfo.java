package com.moqaf.customer.dto.Response;

public record CustomerInfo (
    Long userId,
    String firstname,
    String lastname,
    String email,
    String phonenumber,
    String photo
){}
