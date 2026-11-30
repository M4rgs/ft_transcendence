package app.service;

import org.springframework.http.HttpStatus;

public record BookingResult<T>(HttpStatus status, T body) {

    public static <T> BookingResult<T> of(HttpStatus status, T body) {
        return new BookingResult<>(status, body);
    }

    public static <T> BookingResult<T> ok(T body) {
        return of(HttpStatus.OK, body);
    }

    public static <T> BookingResult<T> badRequest(T body) {
        return of(HttpStatus.BAD_REQUEST, body);
    }

    public static <T> BookingResult<T> unauthorized(T body) {
        return of(HttpStatus.UNAUTHORIZED, body);
    }

    public static <T> BookingResult<T> forbidden(T body) {
        return of(HttpStatus.FORBIDDEN, body);
    }

    public static <T> BookingResult<T> notFound(T body) {
        return of(HttpStatus.NOT_FOUND, body);
    }
}
