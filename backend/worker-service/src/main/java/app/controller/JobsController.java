package app.controller;

import app.entity.Worker;
import app.repository.WorkerRepository;
import app.service.JwtService;
import app.service.JobsService;
import app.repository.JobsRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import app.entity.Jobs;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/worker")
public class JobsController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final JobsService jobsService;
    private final JobsRepository jobsRepository;

    public  JobsController(JwtService jwtService,WorkerRepository workerRepository,JobsService jobsService,JobsRepository jobsRepository){
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.jobsService = jobsService;
        this.jobsRepository = jobsRepository;
    }

    @GetMapping("profile/jobs")
    public ResponseEntity<?> getMyJobs(@CookieValue(value = "SESSION", required = false) String token, @RequestParam(defaultValue = "2026") int year) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");
        
        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        Map<String, Object> response = jobsService.getYearlyJobs(id, year);

        return ResponseEntity.ok(response);
    }

    @GetMapping("profile/getAllJobs")
    public ResponseEntity<?> getIncommingJobs(@CookieValue(value = "SESSION", required = false) String token){
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        List<Jobs> allJobs = jobsRepository.getAllJobs(id);
        
        return ResponseEntity.ok(allJobs);
    }
}