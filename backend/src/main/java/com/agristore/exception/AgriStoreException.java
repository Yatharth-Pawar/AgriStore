package com.agristore.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class AgriStoreException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    public AgriStoreException(String message, HttpStatus status, String code) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public static AgriStoreException notFound(String message) {
        return new AgriStoreException(message, HttpStatus.NOT_FOUND, "NOT_FOUND");
    }

    public static AgriStoreException badRequest(String message) {
        return new AgriStoreException(message, HttpStatus.BAD_REQUEST, "BAD_REQUEST");
    }

    public static AgriStoreException conflict(String message) {
        return new AgriStoreException(message, HttpStatus.CONFLICT, "CONFLICT");
    }

    public static AgriStoreException unauthorized(String message) {
        return new AgriStoreException(message, HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
    }

    public static AgriStoreException forbidden(String message) {
        return new AgriStoreException(message, HttpStatus.FORBIDDEN, "FORBIDDEN");
    }
}
