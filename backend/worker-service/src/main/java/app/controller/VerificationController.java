package app.controller;

import app.entity.Worker;
import app.dto.VerificationStats;
import app.repository.WorkerRepository;

import org.springframework.http.ResponseEntity;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.CookieValue;

import app.service.JwtService;

@RestController
@RequestMapping("/api/worker")
public class VerificationController{

    private final WorkerRepository workerRepository;
    private final JwtService jwtService;

    public VerificationController(WorkerRepository workerRepository, JwtService jwtService) {
        this.workerRepository = workerRepository;
        this.jwtService = jwtService;
    }

    @PatchMapping("/verification/verify/{id}")
    public ResponseEntity<String> setVerifiedWorker(@PathVariable Long id, @CookieValue(value = "SESSION", required = false) String token){

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"admin".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Not authorized");

        Worker worker =  workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found !");

        worker.setVerified("VERIFIED");

        workerRepository.save(worker);

        return ResponseEntity.ok("worker verified !");
    }

    @PatchMapping("/verification/reject/{id}")
    public ResponseEntity<String> setRejecteddWorker(@PathVariable Long id, @CookieValue(value = "SESSION", required = false) String token){

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        if (!"admin".equals(jwtService.getRole(token)))
            return ResponseEntity.status(403).body("Not authorized");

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
            workerRepository.countByVerified("VERIFIED"),
            workerRepository.countByVerified("PENDING"),
            workerRepository.countByVerified("REJECTED")
        ));

    }

}
