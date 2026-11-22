package app.controller;

import app.entity.Worker;
import app.repository.WorkerRepository;
import app.service.JwtService;
import app.service.EarningsService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/worker/profile")
public class EarningsController {

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final EarningsService earningsService;

    public EarningsController(WorkerRepository workerRepository, JwtService jwtService, EarningsService earningsService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.earningsService = earningsService;
    }

    @GetMapping("/earnings")
    public ResponseEntity<?> getMyEarnings(@CookieValue(value = "SESSION", required = false) String token, @RequestParam(defaultValue = "2026") int year) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        Map<String, Object> response = earningsService.getYearlyEarnings(id, year);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/addEarnings")
    public ResponseEntity<?> addEarns(@CookieValue(value = "SESSION", required=false) String token, @RequestParam int amount){

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");
        
        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        earningsService.addEarning(id, amount);
        
        return ResponseEntity.ok("added " + amount + " to the worker succefully !");
    }

    @PostMapping("/internal/addEarnings")
    public ResponseEntity<?> addEarnings(@RequestParam Long workerId, @RequestParam double amount) {
        Worker worker = workerRepository.findById(workerId).orElse(null);
    
        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");
    
        earningsService.addEarning(workerId, amount);
        worker.setCompletedJobs(worker.getCompletedJobs() + 1);
    
        return ResponseEntity.ok("Earnings added successfully");
    }
}