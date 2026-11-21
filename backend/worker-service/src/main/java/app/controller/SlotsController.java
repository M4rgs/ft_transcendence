package app.controller;

import app.dto.SlotsRequest;
import app.dto.SlotDto;
import app.entity.Worker;
import app.entity.WorkerSlot;
import app.repository.WorkerRepository;
import app.repository.WorkerSlotRepository;
import app.service.JwtService;



import java.util.List;
import java.util.ArrayList;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.time.LocalTime;

@Transactional
@RestController
@RequestMapping("/api/worker")
public class SlotsController {

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final WorkerSlotRepository workerSlotRepository;

    public SlotsController(
            WorkerRepository workerRepository,
            WorkerSlotRepository workerSlotRepository,
            JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.workerSlotRepository = workerSlotRepository;
    }

    private List<WorkerSlot> parseSlots(List<SlotDto> slots, Worker worker) {

        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();
    
        List<WorkerSlot> result = new ArrayList<>();
    
        if (slots == null)
            throw new IllegalArgumentException("Slots cannot be null");
    
        for (SlotDto slot : slots) {
            if (slot.start() == null || slot.end() == null)
                throw new IllegalArgumentException("Start and end are required");
    
            LocalDateTime start = slot.start();
            LocalDateTime end = slot.end();
    
            if (!start.isBefore(end))
                throw new IllegalArgumentException("End must be after start");
    
            if (start.toLocalDate().isBefore(today))
                throw new IllegalArgumentException("Cannot select a past date");
    
            if (start.isBefore(now))
                throw new IllegalArgumentException("Cannot select a past time");

            if (start.toLocalTime().isBefore(LocalTime.of(8, 0)) ||
                    (end.toLocalDate().equals(start.toLocalDate()) && end.toLocalTime().isAfter(LocalTime.of(23, 59))) ||
                    end.toLocalDate().isAfter(start.toLocalDate()) && 
                    (!end.toLocalDate().equals(start.toLocalDate().plusDays(1)) || !end.toLocalTime().equals(LocalTime.MIDNIGHT)))
                        throw new IllegalArgumentException("Availability must be between 08:00 and 24:00");
    
            if (Duration.between(start, end).toHours() < 2)
                throw new IllegalArgumentException("A slot must be at least 2 hours");
    
            for (WorkerSlot existing : result) {
                if (start.isBefore(existing.getEnd()) && existing.getStart().isBefore(end))
                    throw new IllegalArgumentException("Slots cannot overlap");
            }
    
            WorkerSlot entity = new WorkerSlot();
            entity.setWorker(worker);
            entity.setStart(start);
            entity.setEnd(end);
            result.add(entity);
        }
    
        return result;
    }
    
    @PostMapping("/profile/openslots")
    public ResponseEntity<String> openSlots(@CookieValue(value = "SESSION", required = false) String token, @RequestBody SlotsRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.notFound().build();

        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");

        List<WorkerSlot> entities = parseSlots(req.availableSlots(), worker);

        workerSlotRepository.deleteByWorkerId(id);

        workerSlotRepository.saveAll(entities);

        return ResponseEntity.ok("Slots saved successfully");
    }


    @GetMapping("/profile/getslots")
    public ResponseEntity<?> GetSlots(@CookieValue(value = "SESSION", required = false) String token){
        
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("worker not found");
        
        if (worker.getVerified().equals("PENDING") || worker.getVerified().equals("REJECTED"))
            return ResponseEntity.status(403).body("Worker is not Verified");
        
        List<SlotDto> slots = workerSlotRepository.findByWorkerId(id)
                            .stream()
                            .map(slot -> new SlotDto(
                                slot.getId(),
                                slot.getStart(),
                                slot.getEnd()
                            ))
                            .toList();
                        

        return ResponseEntity.ok(slots);
    }
}