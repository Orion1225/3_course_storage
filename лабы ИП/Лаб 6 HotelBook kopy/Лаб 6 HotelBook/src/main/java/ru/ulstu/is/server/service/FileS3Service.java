package ru.ulstu.is.server.service;

import java.io.IOException;
import java.io.InputStream;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.InputStreamResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import io.awspring.cloud.s3.S3Resource;
import io.awspring.cloud.s3.S3Template;
import ru.ulstu.is.server.entity.FileEntity;
import ru.ulstu.is.server.error.FileErrorException;
import ru.ulstu.is.server.repository.FileRepository;
import software.amazon.awssdk.core.exception.SdkServiceException;

/**
 * Хранение файлов в S3-совместимом хранилище (профиль s3).
 */
@Service
@Profile("s3")
class FileS3Service extends FileCommonService {
    private final S3Template s3Template;
    private final String bucketName;

    protected FileS3Service(
            FileRepository repository, S3Template s3Template,
            @Value("${storage.bucket-name}") String bucketName) {
        super(repository);
        this.s3Template = s3Template;
        this.bucketName = bucketName;
    }

    @Override
    protected void writeToStorage(InputStream inputStream, String path) {
        s3Template.upload(bucketName, path, inputStream);
    }

    @Override
    protected String getErrorMessage() {
        return "Failed to upload file to S3";
    }

    @Override
    @Transactional(readOnly = true)
    public Resource download(Long id) {
        final FileEntity entity = getEntityOrThrow(id);
        try {
            final S3Resource s3Resource = s3Template.download(bucketName, entity.getPath());
            if (s3Resource.exists() && s3Resource.isReadable()) {
                return new InputStreamResource(s3Resource.getInputStream());
            }
            throw new FileErrorException("Can't read file " + entity.getPath());
        } catch (IOException e) {
            throw new FileErrorException("Can't download file from S3 storage", e);
        }
    }

    @Override
    @Transactional
    public void delete(Long id) {
        final FileEntity entity = getEntityOrThrow(id);
        try {
            if (s3Template.objectExists(bucketName, entity.getPath())) {
                s3Template.deleteObject(bucketName, entity.getPath());
            }
            repository.delete(entity);
        } catch (SdkServiceException e) {
            throw new FileErrorException("Can't remove file from S3 storage: " + entity.getPath(), e);
        }
    }
}
