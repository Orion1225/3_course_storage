package ru.ulstu.is.server.configuration;

import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Profile;

import io.awspring.cloud.autoconfigure.s3.S3AutoConfiguration;

/**
 * Подключает клиент S3 только в профиле s3.
 */
@Configuration
@Profile("s3")
@Import(S3AutoConfiguration.class)
public class S3Configuration {
}
