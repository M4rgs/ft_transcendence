package app.controller;

import app.entity.Worker;
import app.entity.Portfolio;
import app.repository.WorkerRepository;
import app.repository.PortfolioRepository;
import app.service.JwtService;

import org.springframework.http.ResponseEntity;

import java.util.List;

import java.io.IOException;

import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import jakarta.servlet.http.Cookie;

import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.UUID;
import java.io.File; 

import java.nio.file.Files;

import org.springframework.web.multipart.MultipartFile;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/worker")
public class PotfolioController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final PortfolioRepository portfolioRepository;

    public PotfolioController(WorkerRepository workerRepository, JwtService jwtService, PortfolioRepository portfolioRepository) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.portfolioRepository = portfolioRepository;
    }


    @PostMapping("/profile/portfolio")
    public ResponseEntity<?> uploadPortfolio(@RequestParam("file") MultipartFile file, @CookieValue(value = "SESSION", required = false) String token) throws IOException {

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
            
        if (portfolioRepository.countByWorkerId(id) >= 4)
            return ResponseEntity.badRequest().body("Maximum 4 portfolio photos allowed");

        String filename = UUID.randomUUID() + ".jpg";
        Path directory = Paths.get("/app/uploads/portfolio/" + id);
        Files.createDirectories(directory);

        Path newPath = directory.resolve(filename);
        Files.copy(file.getInputStream(), newPath);

        Portfolio portfolio = new Portfolio();
        portfolio.setWorkerId(id);
        portfolio.setImagePath("/uploads/portfolio/" + id + "/" + filename);

        Portfolio savedPortfolio = portfolioRepository.save(portfolio);

        return ResponseEntity.ok(savedPortfolio);
    }

    @GetMapping("/profile/portfolio")
    public ResponseEntity<?> getPortfolio(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        List<Portfolio> portfolio = portfolioRepository.findByWorkerId(id);

        return ResponseEntity.ok(portfolio);
    }

    @GetMapping("/profile/portfolio/{workerId}/{filename}")
    public ResponseEntity<Resource> getPortfolioImage(@PathVariable Long workerId, @PathVariable String filename) throws IOException {

        Path directory = Paths.get("/app/uploads/portfolio/" + workerId).toAbsolutePath().normalize();
        Path file = directory.resolve(filename).normalize();

        if (!file.startsWith(directory) || !Files.exists(file))
            return ResponseEntity.notFound().build();

        Resource resource = new UrlResource(file.toUri());

        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(resource);
    }

    @DeleteMapping("/profile/portfolio/{id}")
    public ResponseEntity<?> deletePortfolio(@PathVariable Long id, @CookieValue(value = "SESSION", required = false) String token) throws IOException {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).build();

        Long workerId = Long.parseLong(jwtService.getUserId(token));

        Portfolio portfolio = portfolioRepository.findById(id).orElse(null);

        if (portfolio == null || !portfolio.getWorkerId().equals(workerId))
            return ResponseEntity.notFound().build();

        Path file = Paths.get("/app/uploads/portfolio/" + workerId)
            .resolve(Paths.get(portfolio.getImagePath()).getFileName());

        Files.deleteIfExists(file);
        portfolioRepository.delete(portfolio);

        return ResponseEntity.ok().build();
    }

}
