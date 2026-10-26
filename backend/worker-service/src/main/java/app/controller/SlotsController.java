package app.controller;

import app.dto.SlotsRequest;
import app.dto.SlotDto;
import app.entity.Worker;
import app.entity.WorkerSlot;
import app.repository.WorkerRepository;
import app.repository.WorkerSlotRepository;
import app.service.JwtService;


import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.ArrayList;

import lombok.extern.slf4j.Slf4j;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping("/profile/openslots")
    public ResponseEntity<String> openSlots(@CookieValue(value = "SESSION", required = false) String token, @RequestBody SlotsRequest request) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));

        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.notFound().build();

        List<SlotDto> slots = request.availableSlots();

        if (slots == null)
            return ResponseEntity.badRequest().body("Slots are required");

        List<WorkerSlot> entities = new ArrayList<>();

        for (SlotDto slot : slots) {
            if (slot.start() == null || slot.end() == null || !slot.end().isAfter(slot.start())) {
                return ResponseEntity.badRequest().body("Invalid slot dates");
            }

            entities.add(new WorkerSlot(worker, slot.start(), slot.end()));
        }

        workerSlotRepository.deleteByWorkerId(id);

        workerSlotRepository.saveAll(entities);

        return ResponseEntity.ok("Slots saved successfully");
    }
}