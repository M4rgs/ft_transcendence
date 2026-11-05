package app.controller;

import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.server.ResponseStatusException;

import app.model.ApiErrorResponse;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler
{
    @ExceptionHandler(HttpClientErrorException.class)
    public ResponseEntity<ApiErrorResponse> handleClientError(HttpClientErrorException ex, HttpServletRequest request) 
    {

        HttpStatus status = HttpStatus.valueOf(ex.getStatusCode().value());

        String message = switch (status) {
            case BAD_REQUEST -> "Invalid request";
            case UNAUTHORIZED -> "Authentication required";
            case FORBIDDEN -> "Operation is forbidden";
            case NOT_FOUND -> "Requested resource was not found";
            case CONFLICT -> "Request conflicts with the current state";
            default -> "Auth-service rejected the request";
        };

        return buildError(status, message, request);
    }

    @ExceptionHandler(HttpServerErrorException.class)
    public ResponseEntity<ApiErrorResponse> handleServerError(HttpServerErrorException ex, HttpServletRequest request) 
    {
        return buildError(HttpStatus.BAD_GATEWAY, "Auth-service failed while processing the request", request);
    }

    @ExceptionHandler(ResourceAccessException.class)
    public ResponseEntity<ApiErrorResponse> handleResourceAccess(ResourceAccessException ex, HttpServletRequest request) 
    {
        return buildError(HttpStatus.SERVICE_UNAVAILABLE, "Auth-service is currently unavailable", request);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ApiErrorResponse> handleResponseStatus(
            ResponseStatusException ex,
            HttpServletRequest request) {

        HttpStatus status = HttpStatus.valueOf(
            ex.getStatusCode().value()
        );

        String message = ex.getReason() != null ? ex.getReason() : status.getReasonPhrase();

        return buildError(status, message, request);
    }

    private ResponseEntity<ApiErrorResponse> buildError(
            HttpStatus status,
            String message,
            HttpServletRequest request) {

        ApiErrorResponse error = new ApiErrorResponse(
            Instant.now(),
            status.value(),
            status.getReasonPhrase(),
            message,
            request.getRequestURI()
        );

        return ResponseEntity.status(status).body(error);
    }
}