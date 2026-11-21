package app.controller;

import app.entity.Worker;
import app.repository.WorkerRepository;
import app.service.JwtService;

import org.springframework.http.ResponseEntity;

import java.io.IOException;

import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.UUID;

import java.nio.file.Files;

import org.springframework.web.multipart.MultipartFile;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/worker")
public class UploadController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public UploadController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PostMapping("/profile/changepfp")
    public ResponseEntity<String> changePfp(@RequestParam("file") MultipartFile file, @CookieValue(value = "SESSION", required = false) String token) throws IOException  {
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));
        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");
        
        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        if (file.isEmpty())
            return ResponseEntity.badRequest().body("Please select a photo!");

        String filename = UUID.randomUUID() + ".jpg";
        Path directory = Paths.get("/app/uploads/pfp/");
        Files.createDirectories(directory);

        Path newPath = directory.resolve(filename);
        Files.copy(file.getInputStream(), newPath);

        String oldAvatar = worker.getAvatar();

        worker.setAvatar("/api/worker/profile/avatar/" + filename);
        workerRepository.save(worker);

        if (oldAvatar != null && !oldAvatar.isBlank()) {
            Path oldPath = directory.resolve(oldAvatar).normalize();

            if (oldPath.getParent().equals(directory.normalize()))
                    Files.deleteIfExists(oldPath);
        }

        return ResponseEntity.ok(filename);
    }

    @GetMapping("/profile/avatar/{filename:.+}")
    public ResponseEntity<Resource> getAvatar(@PathVariable String filename) throws IOException {

        Path directory = Paths.get("/app/uploads/pfp/")
                .toAbsolutePath()
                .normalize();

        Path file = directory.resolve(filename).normalize();

        if (!file.startsWith(directory) || !Files.isRegularFile(file)) {
            return ResponseEntity.notFound().build();
        }

        Resource resource = new UrlResource(file.toUri());

        return ResponseEntity.ok()
                .contentType(MediaType.IMAGE_JPEG)
                .body(resource);
    }

}
