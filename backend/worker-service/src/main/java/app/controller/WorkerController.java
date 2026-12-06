package app.controller;

import app.entity.Worker;
import app.dto.InfromationsRequest;
import app.dto.FullInfosRequest;
import app.dto.SlotDto;
import app.dto.GetWorkersByIdsRequest;
import app.repository.WorkerRepository;
import app.repository.WorkerSlotRepository;
import app.repository.PortfolioRepository;
import app.service.JwtService;
import app.service.JobsService;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.time.LocalDate;
import java.time.LocalDateTime;
import org.springframework.http.ResponseEntity;

import java.util.List;


import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/worker")
public class WorkerController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final WorkerSlotRepository workerSlotRepository;
    private final PortfolioRepository portfolioRepository;
    private final JobsService jobsService;

    public WorkerController(WorkerRepository workerRepository, JwtService jwtService, WorkerSlotRepository workerSlotRepository, PortfolioRepository portfolioRepository, JobsService jobsService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.workerSlotRepository = workerSlotRepository;
        this.portfolioRepository = portfolioRepository;
        this.jobsService = jobsService;
    }

    @PostMapping("/initialize/{id}")
    public ResponseEntity<String> initialize(@PathVariable Long id, @RequestParam String firstName, @RequestParam String lastName, @RequestParam String phone, @RequestParam String email,  @RequestParam String profession, @RequestParam String  location, @RequestParam double latitude, @RequestParam double longitude, @RequestParam String primarySkills, @RequestParam double maximumRate, @RequestParam double minimumRate, @RequestParam int experience, @RequestParam LocalDate createdAt, @RequestParam String certificatePath, @RequestParam String nationalId) {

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
        worker.setCertificatePath(certificatePath);
        worker.setNationalId(nationalId);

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

        workerRepository.save(worker);

        Integer reliability = worker.getReliability();
        InfromationsRequest infos = new InfromationsRequest(worker.getFirstName(), worker.getLastName(),worker.getPhone(), worker.getEmail(),  worker.getProfession(), worker.getPrimarySkills(), worker.getLocation(), worker.getExperience(), worker.getCompletedJobs(), worker.getRating(),  worker.getMinimumRate(), worker.getMaximumRate(), worker.getEmergencyPrice(), worker.getVerified(), worker.getAbout(), worker.getAvatar(), worker.getCreatedAt(), worker.getAvaiable(), reliability == null ? 0 : reliability);
        

        return ResponseEntity.ok(infos);
    }

    @PostMapping("/profile/internal/reliability")
    public ResponseEntity<Void> updateReliability(@RequestParam Long workerId, @RequestBody List<String> bookingStatuses) {
        
        if (bookingStatuses == null)
            return ResponseEntity.badRequest().build();

        Worker worker = workerRepository.findById(workerId).orElse(null);
        if (worker == null)
            return ResponseEntity.notFound().build();

        worker.setReliability(jobsService.calculateReliability(bookingStatuses));
        workerRepository.save(worker);
        return ResponseEntity.noContent().build();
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
            worker.getReliability(),
            worker.getMinimumRate(),
            worker.getMaximumRate(),
            worker.getEmergencyPrice(),
            worker.getVerified(),
            worker.getAbout(),
            worker.getAvatar(),
            worker.getLatitude(),
            worker.getLongitude(),
            slots,
            portfolioRepository.findByWorkerId(worker.getId())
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


    @GetMapping("/check/exists")
    public ResponseEntity<?> checkWorkerExists(@RequestParam Long workerId) {
    
        Worker worker = workerRepository.findById(workerId).orElse(null);
    
        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (!worker.getVerified().equals("VERIFIED"))
            return ResponseEntity.status(403).body("Worker is not verified");
    
        return ResponseEntity.ok(true);
    }

    @GetMapping("/check/slot")
    public ResponseEntity<?> checkSlotAvailability(@RequestParam Long workerId, @RequestParam String date, @RequestParam String time) {
        Worker worker = workerRepository.findById(workerId).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        LocalDateTime requestedTime = LocalDateTime.parse(date + "T" + time);

        boolean isAvailable = workerSlotRepository.findByWorkerId(workerId)
            .stream()
            .anyMatch(slot -> {
                LocalDateTime start = slot.getStart();
                LocalDateTime end = slot.getEnd();

                return !requestedTime.isBefore(start) && requestedTime.isBefore(end);
            });

        return ResponseEntity.ok(isAvailable);
    }

    @PostMapping("/getWorkersByIds")
    public ResponseEntity<List<Worker>> getWorkersByIds(@RequestBody GetWorkersByIdsRequest request) {
        
        return ResponseEntity.ok(workerRepository.findByIdIn(request.userIds()));
    }

    @PostMapping("getTopWorkers")
    public ResponseEntity<?> getTopWorkers(@RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "50") int size) {

        if (page < 0 || size <= 0)
            return ResponseEntity.badRequest().body("Invalid page or size parameters");

        size = Math.min(size, 100);

        Pageable pageable = PageRequest.of(page, size);
        Page<Worker> result = workerRepository.findTopWorkers(pageable);

        return ResponseEntity.ok(result);
    }

    @PutMapping("/rating/{workerId}")
    public ResponseEntity<?> updateRating(@PathVariable Long workerId, @RequestParam(defaultValue = "0") Double rating) {
        Worker worker = workerRepository.findById(workerId).orElse(null);
    
        if (worker == null)
            return ResponseEntity.status(404).body("worker not found");
    
        worker.setRating(rating);
        workerRepository.save(worker);
    
        return ResponseEntity.ok().build();
    }
}
