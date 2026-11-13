package com.moqaf.customer.exception;


import com.moqaf.customer.exception.ApiError;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;


import java.time.LocalDateTime;
import java.util.Map;

@RestControllerAdvice 
public class GlobalExceptionHandler {
    
    @ExceptionHandler(CustomerNotFoundException.class)
    public ResponseEntity<ApiError> HandlerCustomerNotFound(
        CustomerNotFoundException ex, 
        HttpServletRequest request
    ) {
        
        return buildResponse(
            HttpStatus.NOT_FOUND,
            ex.getMessage(),
            request.getRequestURI(),
            null
        );
    }

    @ExceptionHandler(CustomerAlreadyExistsException.class)
    public  ResponseEntity<ApiError> CustomerAlreadyExistsException(
        CustomerAlreadyExistsException ex, 
        HttpServletRequest request
    ){

        return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), request.getRequestURI(), null);
    }


    public ResponseEntity<ApiError> buildResponse(HttpStatus status, String message, String path, Map<String, String> validationErrors){
        ApiError error = new ApiError(
            LocalDateTime.now(),
            status.value(),
            status.getReasonPhrase(),
            message,
            path,
            validationErrors
        );
        return ResponseEntity.status(status).body(error) ;
    }


}
