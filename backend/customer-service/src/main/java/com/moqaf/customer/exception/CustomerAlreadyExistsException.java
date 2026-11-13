package com.moqaf.customer.exception;

public class CustomerAlreadyExistsException extends RuntimeException {
    
    public  CustomerAlreadyExistsException(String message){
        super(message);
    }
}
