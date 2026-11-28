
package app.controller;

import app.dto.SlotsRequest;
import app.dto.SlotDto;
import app.entity.Worker;
import app.entity.WorkerSlot;
import app.repository.WorkerRepository;
import app.repository.WorkerSlotRepository;
import app.service.JwtService;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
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

    private void validateSlot( SlotDto slot, WorkerSlot existing, LocalDateTime now, List<WorkerSlot> submitted) {

        if (slot.start() == null || slot.end() == null)
            throw new IllegalArgumentException("Start and end are required");

        LocalDateTime start = slot.start();
        LocalDateTime end = slot.end();

        if (!start.isBefore(end))
            throw new IllegalArgumentException("End must be after start");

        boolean isNewOrChanged = existing == null || !start.equals(existing.getStart()) || !end.equals(existing.getEnd());

        if (isNewOrChanged) {
            if (start.toLocalDate().isBefore(now.toLocalDate()) || start.isBefore(now))
                throw new IllegalArgumentException("Cannot select a past time");
        }

        if (start.toLocalTime().isBefore(LocalTime.of(8, 0))
                || end.isAfter(start.toLocalDate().plusDays(1).atStartOfDay())
                || end.toLocalDate().isBefore(start.toLocalDate())) {
            throw new IllegalArgumentException(
                    "Availability must be between 08:00 and 24:00");
        }

        if (Duration.between(start, end).toMinutes() < 120)
            throw new IllegalArgumentException("A slot must be at least 2 hours");

        for (WorkerSlot other : submitted) {
            if (start.isBefore(other.getEnd())
                    && other.getStart().isBefore(end)) {
                throw new IllegalArgumentException("Slots cannot overlap");
            }
        }
    }

    @PostMapping("/profile/openslots")
    public ResponseEntity<?> openSlots( @CookieValue(value = "SESSION", required = false) String token, @RequestBody SlotsRequest req) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));
        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.notFound().build();

        if ("PENDING".equals(worker.getVerified())
                || "REJECTED".equals(worker.getVerified())) {
            return ResponseEntity.status(403).body("Worker is not Verified");
        }

        try {
            if (req == null || req.availableSlots() == null)
                throw new IllegalArgumentException("Slots cannot be null");

            LocalDateTime now = LocalDateTime.now();

            List<WorkerSlot> existingSlots =
                    workerSlotRepository.findByWorkerId(id);

            Map<Long, WorkerSlot> existingById = new HashMap<>();
            for (WorkerSlot existing : existingSlots)
                existingById.put(existing.getId(), existing);

            Set<Long> submittedIds = new HashSet<>();
            List<WorkerSlot> submittedEntities = new ArrayList<>();
            List<WorkerSlot> entitiesToSave = new ArrayList<>();

            for (SlotDto slot : req.availableSlots()) {
                if (slot == null)
                    throw new IllegalArgumentException("Invalid slot");

                WorkerSlot entity;
                WorkerSlot existing = null;

                if (slot.id() != null && slot.id() > 0) {
                    if (!submittedIds.add(slot.id()))
                        throw new IllegalArgumentException("Duplicate slot ID");

                    existing = existingById.get(slot.id());

                    if (existing == null)
                        throw new IllegalArgumentException("Invalid slot ID");

                    entity = existing;
                } else {
                    entity = new WorkerSlot();
                    entity.setWorker(worker);
                }

                validateSlot(slot, existing, now, submittedEntities);

                entity.setStart(slot.start());
                entity.setEnd(slot.end());

                submittedEntities.add(entity);
                entitiesToSave.add(entity);
            }

            List<WorkerSlot> toDelete = new ArrayList<>();

            for (WorkerSlot existing : existingSlots) {
                if (!submittedIds.contains(existing.getId()))
                    toDelete.add(existing);
            }

            workerSlotRepository.deleteAll(toDelete);

            List<WorkerSlot> saved =
                    workerSlotRepository.saveAll(entitiesToSave);

            List<SlotDto> result = saved.stream()
                    .map(slot -> new SlotDto(
                            slot.getId(),
                            slot.getStart(),
                            slot.getEnd()))
                    .toList();

            return ResponseEntity.ok(result);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/profile/getslots")
    public ResponseEntity<?> getSlots(@CookieValue(value = "SESSION", required = false) String token) {

        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));
        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if ("PENDING".equals(worker.getVerified())
                || "REJECTED".equals(worker.getVerified())) {
            return ResponseEntity.status(403).body("Worker is not Verified");
        }

        List<SlotDto> slots = workerSlotRepository.findByWorkerId(id)
                .stream()
                .map(slot -> new SlotDto(
                        slot.getId(),
                        slot.getStart(),
                        slot.getEnd()))
                .toList();

        return ResponseEntity.ok(slots);
    }
}
