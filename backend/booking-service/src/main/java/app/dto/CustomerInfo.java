package app.dto;

public record CustomerInfo(    
    Long userId,
    String firstname,
    String lastname,
    String email,
    String phonenumber
) {}
