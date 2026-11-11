package app.controller;

import app.entity.Worker;
import app.dto.PersonalRequest;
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
public class PersonalController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public PersonalController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PutMapping("/personal")
    public ResponseEntity<String> updatePersonalInfo( @RequestBody PersonalRequest req, @CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        Worker workByPhone = workerRepository.findByPhone(req.phone());

        if (workByPhone != null && !workByPhone.getId().equals(id))
            return ResponseEntity.status(409).body("Phone already in use!");
        
        if (req.about() != null && !req.about().isBlank() && req.about().length() <= 30)
            worker.setAbout(req.about());

        worker.setPhone(req.phone());
        workerRepository.save(worker);

        return ResponseEntity.ok("Personal information updated!");
    }

        
}
