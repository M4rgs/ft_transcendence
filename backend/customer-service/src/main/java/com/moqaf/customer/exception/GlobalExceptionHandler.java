package com.moqaf.customer.exception;




import jakarta.servlet.http.HttpServletRequest;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;


import java.time.LocalDateTime;

import java.util.Map;
import java.util.stream.Collectors;

@RestControllerAdvice 
public class GlobalExceptionHandler {
    
    @ExceptionHandler(CustomerNotFoundException.class)
    public ResponseEntity<ApiError> handleCustomerNotFound(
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
    public  ResponseEntity<ApiError> handleCustomerAlreadyExists(
        CustomerAlreadyExistsException ex, 
        HttpServletRequest request
    ){

        return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), request.getRequestURI(), null);
    }

    @ExceptionHandler(AddressLimitExceededException.class)
    public ResponseEntity<ApiError> handleAddressLimit(AddressLimitExceededException ex, HttpServletRequest req){
        
        return buildResponse(HttpStatus.CONFLICT, ex.getMessage(), req.getRequestURI(), null);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidationError(MethodArgumentNotValidException ex, HttpServletRequest req){

            Map<String, String> error = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .collect(Collectors.toMap(
                    fieldError -> fieldError.getField(),
                    fieldError -> fieldError.getDefaultMessage(),
                    (existing, replacement) -> existing    
                ));

        return buildResponse(
                HttpStatus.BAD_REQUEST,
                "Validation failed",
                req.getRequestURI(),
                error);
    }


    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiError> handleInvalidJson(HttpMessageNotReadableException ex, HttpServletRequest req){

        return buildResponse(
            HttpStatus.BAD_REQUEST,
            "Invalid or malformed request body",
            req.getRequestURI(),
            null
        );

    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ApiError> handleInvalidParameter(
        MethodArgumentTypeMismatchException ex, HttpServletRequest request
    ) {
        return buildResponse(
            HttpStatus.BAD_REQUEST,
            "Invalid value for parameter '" + ex.getName() + "'",
            request.getRequestURI(),
            null
        );
    }

    @ExceptionHandler(org.springframework.web.server.ResponseStatusException.class)
    public ResponseEntity<ApiError> handleResponseStatus(
        org.springframework.web.server.ResponseStatusException ex,
        HttpServletRequest request
    ) {
        return buildResponse(
            HttpStatus.valueOf(ex.getStatusCode().value()),
            ex.getReason() != null ? ex.getReason() : ex.getMessage(),
            request.getRequestURI(),
            null
        );
    }

    @ExceptionHandler(Exception.class)
    public  ResponseEntity<ApiError> handleException(Exception ex, HttpServletRequest req){
        ex.printStackTrace();
        return buildResponse(
            HttpStatus.INTERNAL_SERVER_ERROR,
            "An unexpected error occurred",
            req.getRequestURI(),
            null
        );
    }

    private ResponseEntity<ApiError> buildResponse(HttpStatus status, String message, String path, Map<String, String> validationErrors){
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
