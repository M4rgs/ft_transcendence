package app.controller;

import app.entity.Worker;
import app.dto.PricingRequest;
import app.dto.InfromationsRequest;
import app.dto.ProfessionRequest;
import app.dto.FullInfosRequest;
import app.dto.SlotDto;
import app.repository.WorkerRepository;
import app.repository.WorkerSlotRepository;
import app.service.JwtService;

import java.time.LocalDate;


import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.io.IOException;

import java.util.List;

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
    private final WorkerSlotRepository workerSlotRepository;

    public WorkerController(WorkerRepository workerRepository, JwtService jwtService, WorkerSlotRepository workerSlotRepository) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.workerSlotRepository = workerSlotRepository;
    }

    @PostMapping("/initialize/{id}")
    public ResponseEntity<String> initialize(@PathVariable Long id, @RequestParam String firstName, @RequestParam String lastName, @RequestParam String phone, @RequestParam String email,  @RequestParam String profession, @RequestParam String  location, @RequestParam double latitude, @RequestParam double longitude, @RequestParam String primarySkills, @RequestParam double maximumRate, @RequestParam double minimumRate, @RequestParam int experience, @RequestParam LocalDate createdAt) {

        if (workerRepository.existsById(id))
            return ResponseEntity.ok("Already initialized");

        Worker worker = new Worker(id, "PENDING");

        worker.setFirstName(firstName);

        worker.setLastName(lastName);

        worker.setProfession(profession);

        worker.setPhone(phone);

        worker.setEmail(email);

        worker.setLocation(location);

        worker.setLatitude(latitude);

        worker.setLongitude(longitude);

        worker.setPrimarySkills(primarySkills);
        worker.setMaximumRate(maximumRate);
        worker.setMinimumRate(minimumRate);
        worker.setExperience(experience);
        worker.setCreatedAt(createdAt);
        worker.setAvatar(null);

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

        InfromationsRequest infos = new InfromationsRequest(worker.getFirstName(), worker.getLastName(),worker.getPhone(), worker.getEmail(),  worker.getProfession(), worker.getPrimarySkills(), worker.getLocation(), worker.getExperience(), worker.getCompletedJobs(), worker.getRating(),  worker.getMinimumRate(), worker.getMaximumRate(), worker.getEmergencyPrice(), worker.getVerified(), worker.getAbout(), worker.getAvatar(), worker.getCreatedAt());
        

        return ResponseEntity.ok(infos);
    }
    @GetMapping("/profile/fullinfos/{id}")
    public ResponseEntity<FullInfosRequest> getFullInfos(@PathVariable Long id) {
        
        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body(null);

        List<SlotDto> slots = workerSlotRepository.findByWorkerId(id)
            .stream()
            .map(slot -> new SlotDto(
                slot.getId(),
                slot.getStart(),
                slot.getEnd()
            ))
            .toList();

        return ResponseEntity.ok(new FullInfosRequest(
            worker.getId(),
            worker.getFirstName(),
            worker.getLastName(),
            worker.getPhone(),
            worker.getProfession(),
            worker.getPrimarySkills(),
            worker.getLocation(),
            worker.getAvaiable(),
            worker.getExperience(),
            worker.getCompletedJobs(),
            worker.getRating(),
            worker.getMinimumRate(),
            worker.getMaximumRate(),
            worker.getEmergencyPrice(),
            worker.getVerified(),
            worker.getAbout(),
            worker.getAvatar(),
            worker.getLatitude(),
            worker.getLongitude(),
            slots
        ));
    }

    @PutMapping("/profile/availablity")
    public ResponseEntity<String> setAvailability(@CookieValue(value = "SESSION", required = false) String token, @RequestParam Boolean avaiable){  

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found");

        worker.setAvaiable(avaiable);

        workerRepository.save(worker);

        return ResponseEntity.ok("Availability updated");
    }

}
