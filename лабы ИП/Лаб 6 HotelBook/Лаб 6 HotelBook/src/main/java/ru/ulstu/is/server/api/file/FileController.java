package ru.ulstu.is.server.api.file;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import ru.ulstu.is.server.configuration.Constants;
import ru.ulstu.is.server.service.FileService;

@RestController
@RequestMapping(Constants.API_URL + FileController.URL)
public class FileController {
    public static final String URL = "/file";

    private final FileService fileService;

    public FileController(FileService fileService) {
        this.fileService = fileService;
    }

    // Имя файла в хранилище уникально и не меняется, поэтому ответ можно кэшировать надолго
    private HttpHeaders buildHeaders(FileRs metadata) {
        final CacheControl cacheControl = CacheControl.maxAge(30, TimeUnit.DAYS)
                .cachePublic()
                .immutable();
        final HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.parseMediaType(metadata.type()));
        headers.setContentDisposition(ContentDisposition.inline()
                .filename(metadata.name(), StandardCharsets.UTF_8).build());
        headers.setContentLength(metadata.size());
        headers.setCacheControl(cacheControl);
        return headers;
    }

    // Картинки запрашивает браузер через <img>, без заголовка Authorization,
    // поэтому скачивание открыто (см. SecurityConfiguration)
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> download(@PathVariable Long id) {
        final FileRs metadata = fileService.get(id);
        final Resource data = fileService.download(id);
        return ResponseEntity.ok()
                .headers(buildHeaders(metadata))
                .body(data);
    }

    // Загрузка изображения (JPEG, PNG, GIF, WEBP); привязывается к отелю или номеру при их сохранении
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('ADMIN')")
    public FileRs upload(@RequestPart MultipartFile file) {
        return fileService.upload(file);
    }
}
