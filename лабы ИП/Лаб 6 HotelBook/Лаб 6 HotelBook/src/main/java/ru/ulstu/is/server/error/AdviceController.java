package ru.ulstu.is.server.error;

import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.RequestDispatcher;
import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class AdviceController {

    private HttpStatus getStatus(HttpServletRequest request) {
        final Integer code = (Integer) request.getAttribute(RequestDispatcher.ERROR_STATUS_CODE);
        return Optional.ofNullable(code)
                .map(HttpStatus::resolve)
                .orElse(HttpStatus.INTERNAL_SERVER_ERROR);
    }

    private ResponseEntity<AdviceErrorBody> createResponse(HttpStatus status, String message) {
        return new ResponseEntity<>(new AdviceErrorBody(status.value(), message), status);
    }

    // Не вошёл в систему или токен недействителен: 401
    @ExceptionHandler(AuthenticationException.class)
    @ResponseStatus(HttpStatus.UNAUTHORIZED)
    public ResponseEntity<AdviceErrorBody> handleAuthFailure(AuthenticationException ex) {
        return createResponse(HttpStatus.UNAUTHORIZED, ex.getMessage());
    }

    // Вошёл, но роли недостаточно для этого действия: 403
    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    public ResponseEntity<AdviceErrorBody> handleAccessDenied(AccessDeniedException ex) {
        return createResponse(HttpStatus.FORBIDDEN, ex.getMessage());
    }

    // Неверные данные при входе, регистрации или обновлении токена: 400
    @ExceptionHandler(InvalidValueException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<AdviceErrorBody> handleInvalidValue(InvalidValueException ex) {
        return createResponse(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Запись не найдена: 404
    @ExceptionHandler(NotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ResponseEntity<AdviceErrorBody> handleNotFound(NotFoundException ex) {
        return createResponse(HttpStatus.NOT_FOUND, ex.getMessage());
    }

    // Нарушены бизнес-правила (занятый номер, неверные даты, неподдерживаемый файл): 400
    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<AdviceErrorBody> handleIllegalArgument(IllegalArgumentException ex) {
        return createResponse(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    // Тело запроса не прошло валидацию (@Valid): 400, в сообщении первая ошибка поля
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ResponseEntity<AdviceErrorBody> handleValidation(MethodArgumentNotValidException ex) {
        final String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .orElse("Validation failed");
        return createResponse(HttpStatus.BAD_REQUEST, message);
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ResponseEntity<AdviceErrorBody> handleAnyException(HttpServletRequest request, Throwable ex) {
        final HttpStatus status = getStatus(request);
        return createResponse(status, ex.getMessage());
    }
}
