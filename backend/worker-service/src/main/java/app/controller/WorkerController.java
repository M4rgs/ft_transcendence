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
@RequestMapping("/api/worker")
public class WorkerController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public WorkerController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PostMapping("/initialize/{id}")
    public ResponseEntity<String> initialize(@PathVariable Long id, @RequestParam String profession, @RequestParam String  location) {

        if (workerRepository.existsById(id))
            return ResponseEntity.ok("Already initialized");

        Worker worker = new Worker(id, false);

        worker.setProfession(profession);

        worker.setLocation(location);

        workerRepository.save(worker);

        return ResponseEntity.ok("Initialized");
    }

    @GetMapping("/profile/me")
    public ResponseEntity<?> getMyInfos(@CookieValue(value = "SESSION", required = false) String token){
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found");

        InfromationsRequest infos = new InfromationsRequest(worker.getProfession(), worker.getSkills(), worker.getLocation(), worker.getExperienceTime(), worker.getCompletedJobs(), worker.getRating(),  worker.getStartingPrice(), worker.getHourlyPrice(), worker.getEmergencyPrice());
        

        return ResponseEntity.ok(infos);
    }
    @PutMapping("/profile/pricing")
    public ResponseEntity<String> setPricingValues( @RequestBody PricingRequest req, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (req.startingPrice() > 0 && req.startingPrice() < 1000)
            worker.setStartingPrice(req.startingPrice());

        if (req.hourlyPrice() > 0 && req.hourlyPrice() < 1000)
            worker.setHourlyPrice(req.hourlyPrice());

        if (req.emergencyPrice() > 0 && req.emergencyPrice() < 1000)
            worker.setEmergencyPrice(req.emergencyPrice());

        workerRepository.save(worker);

        return ResponseEntity.ok("Prices updated!");
    }

    
    @PutMapping("/profile/profession")
    public ResponseEntity<String> setProfession( @RequestBody ProfessionRequest req, @CookieValue(value = "SESSION", required = false) String token) { 
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (req.profession() != null && !req.profession().isBlank() && req.profession().length() <= 12)
            worker.setProfession(req.profession());

        if (req.skills() != null && req.skills().length() <= 12)
            worker.setSkills(req.skills());

        if (req.serviceArea() != null && req.serviceArea().length() <= 12)
            worker.setLocation(req.serviceArea());

        if (req.yearsofExperience() >= 0 && req.yearsofExperience() < 60)
            worker.setExperienceTime(req.yearsofExperience());

        workerRepository.save(worker);

        return ResponseEntity.ok("Professional updated!");
    }

        
}