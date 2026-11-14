package app.controller;

import app.entity.Worker;
import app.dto.PricingRequest;
import app.dto.InfromationsRequest;
import app.dto.ProfessionRequest;
import app.dto.VerificationStats;
import app.repository.WorkerRepository;
import app.service.JwtService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.io.IOException;

import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import java.nio.file.Path;
import java.nio.file.Paths;

import java.util.UUID;
import java.io.File; 

import java.nio.file.Files;

import org.springframework.web.multipart.MultipartFile;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/worker")
public class VerificationController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public VerificationController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PatchMapping("/verification/verify/{id}")
    public ResponseEntity<String> setVerifiedWorker(@PathVariable Long id){

        Worker worker =  workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found !");

        worker.setVerified("VERIFIED");

        workerRepository.save(worker);

        return ResponseEntity.ok("worker verified !");
    }

    @PatchMapping("/verification/reject/{id}")
    public ResponseEntity<String> setRejecteddWorker(@PathVariable Long id){

        Worker worker =  workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found !");

        worker.setVerified("REJECTED");

        workerRepository.save(worker);

        return ResponseEntity.ok("worker rejected !");
    }

    @GetMapping("/getWorkers")
    public ResponseEntity<?> getWorkers(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {

        if (page < 0 || size <= 0)
            return ResponseEntity.badRequest().body("Invalid page or size parameters");

        size = Math.min(size, 100);

        Sort sort = Sort.by(Sort.Order.desc("id"));

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<Worker> result = workerRepository.findByFilters(status, pageable);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/verification/stats")
    public ResponseEntity<?> getVerificationStats() {
        
        return ResponseEntity.ok(new VerificationStats(
            workerRepository.count(),
            workerRepository.countByVerified("APPROVED"),
            workerRepository.countByVerified("PENDING"),
            workerRepository.countByVerified("REJECTED")
        ));

    }

}
