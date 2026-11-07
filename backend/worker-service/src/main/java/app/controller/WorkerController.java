package app.controller;

import app.entity.Worker;
import app.dto.PricingRequest;
import app.dto.InfromationsRequest;
import app.dto.ProfessionRequest;
import app.repository.WorkerRepository;
import app.service.JwtService;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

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
public class WorkerController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public WorkerController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PostMapping("/initialize/{id}")
    public ResponseEntity<String> initialize(@PathVariable Long id, @RequestParam String firstName, @RequestParam String lastName, @RequestParam String phone, @RequestParam String profession, @RequestParam String  location, @RequestParam double latitude, @RequestParam double longitude, @RequestParam String primarySkills, @RequestParam double maximumRate, @RequestParam double minimumRate, @RequestParam int experience) {

        if (workerRepository.existsById(id))
            return ResponseEntity.ok("Already initialized");

        Worker worker = new Worker(id, "PENDING");

        worker.setFirstName(firstName);

        worker.setLastName(lastName);

        worker.setProfession(profession);

        worker.setPhone(phone);

        worker.setLocation(location);

        worker.setLatitude(latitude);

        worker.setLongitude(longitude);

        worker.setPrimarySkills(primarySkills);
        worker.setMaximumRate(maximumRate);
        worker.setMinimumRate(minimumRate);
        worker.setExperience(experience);

        worker.setAvatar("https://avatars.githubusercontent.com/u/186235835?s=400&u=f7d9e443d252224f1260ad50af9d437f581cb224&v=4");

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

        InfromationsRequest infos = new InfromationsRequest(worker.getFirstName(),worker.getLastName(),worker.getPhone(), worker.getProfession(), worker.getPrimarySkills(), worker.getLocation(), worker.getExperience(), worker.getCompletedJobs(), worker.getRating(),  worker.getMinimumRate(), worker.getMaximumRate(), worker.getEmergencyPrice(), worker.getVerified(), worker.getAbout(), worker.getAvatar());
        

        return ResponseEntity.ok(infos);
    }


    @PatchMapping("/verefication/verify/{id}")
    public ResponseEntity<String> setVerifiedWorker(@PathVariable Long id){

        Worker worker =  workerRepository.findById(id).orElse(null);;

        if (worker == null)
            return ResponseEntity.status(401).body("worker not found !");

        worker.setVerified("APPROVED");

        return ResponseEntity.ok("worker verified !");
    }

    @PatchMapping("/verefication/decline/{id}")
    public ResponseEntity<String> setDeclinedWorker(@PathVariable Long id){

        Worker worker =  workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(401).body("worker not found !");

        worker.setVerified("DECLINED");

        return ResponseEntity.ok("worker declined !");
    }

    @GetMapping({"/getWorkers/", "getWorker/{id}"})
    public ResponseEntity<?> getWorkers(@PathVariable(required = false) Long id){

        Long finalId = (id != null ) ? id : 0L;

        Worker worker = workerRepository.findById(finalId).orElse(null);

        if (worker == null) 
            return ResponseEntity.status(401).body("Worker not found !");

        return ResponseEntity.ok(worker);
        
    }

}
