package ru.ulstu.is.server.validation.password;

import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.ConfigurablePropertyAccessor;
import org.springframework.beans.PropertyAccessorFactory;

import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;

public class PasswordMatchValidator implements ConstraintValidator<PasswordMatch, Object> {

    private static final Logger logger = LoggerFactory.getLogger(PasswordMatchValidator.class);

    private String firstFieldName;
    private String secondFieldName;

    @Override
    public void initialize(PasswordMatch constraintAnnotation) {
        firstFieldName = constraintAnnotation.first();
        secondFieldName = constraintAnnotation.second();
    }

    @Override
    public boolean isValid(Object value, ConstraintValidatorContext context) {
        if (value == null) {
            return true;
        }
        try {
            final ConfigurablePropertyAccessor accessor = PropertyAccessorFactory.forDirectFieldAccess(value);
            final Object firstValue = accessor.getPropertyValue(firstFieldName);
            final Object secondValue = accessor.getPropertyValue(secondFieldName);

            final boolean isValid = Objects.equals(firstValue, secondValue);

            if (!isValid) {
                context.disableDefaultConstraintViolation();
                for (String field : new String[] { firstFieldName, secondFieldName }) {
                    context.buildConstraintViolationWithTemplate(context.getDefaultConstraintMessageTemplate())
                            .addPropertyNode(field)
                            .addConstraintViolation();
                }
            }

            return isValid;

        } catch (Exception e) {
            logger.warn("PasswordMatch validation error for fields [{}] and [{}]: {}",
                    firstFieldName, secondFieldName, e.getMessage());
            return true;
        }
    }
}
