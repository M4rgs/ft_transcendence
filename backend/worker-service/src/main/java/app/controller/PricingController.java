package app.controller;

import app.entity.Worker;
import app.dto.PricingRequest;
import app.dto.InfromationsRequest;
import app.dto.ProfessionRequest;
import app.repository.WorkerRepository;
import app.service.JwtService;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/worker/profile")
public class PricingController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public PricingController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PutMapping("/pricing")
    public ResponseEntity<String> setPricingValues( @RequestBody PricingRequest req, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        if (req.minimumRate() > 0 && req.minimumRate() < 1000)
            worker.setMinimumRate(req.minimumRate());

        if (req.maximumRate() > 0 && req.maximumRate() < 1000)
            worker.setMaximumRate(req.maximumRate());

        if (req.emergencyPrice() > 0 && req.emergencyPrice() < 1000)
            worker.setEmergencyPrice(req.emergencyPrice());

        workerRepository.save(worker);

        return ResponseEntity.ok("Prices updated!");
    }

        
}