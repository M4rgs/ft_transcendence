package app.controller;

import app.entity.Worker;
import app.dto.PricingRequest;
import app.dto.InfromationsRequest;
import app.dto.ProfessionRequest;
import app.repository.WorkerRepository;
import app.service.JwtService;
import java.util.Map;
import java.util.Set;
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
@RequestMapping("/api/worker/profile/")
public class ProfessionController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public ProfessionController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PutMapping("/profession")
    public ResponseEntity<String> setProfession( @RequestBody ProfessionRequest req, @CookieValue(value = "SESSION", required = false) String token) { 
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        Set<String> profs = Set.of("Electrician", "Plumber", "Painter", "Mason", "Carpenter", "Welder", "Other");

        if (req.profession() != null && !req.profession().isBlank() && profs.contains(req.profession()))
            worker.setProfession(req.profession());

        if (req.primarySkills() != null && req.primarySkills().length() <= 12)
            worker.setPrimarySkills(req.primarySkills());

        if (req.serviceArea() != null && req.serviceArea().length() <= 12)
            worker.setLocation(req.serviceArea());

        if (req.experience() >= 0 && req.experience() < 60)
            worker.setExperience(req.experience());

        workerRepository.save(worker);

        return ResponseEntity.ok("Professional updated!");
    }

        
}