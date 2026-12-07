package com.moqaf.customer.controller.CustomerWorker;

import com.moqaf.customer.service.SecurityUtils;
import com.moqaf.customer.service.Client.WorkerServiceClient;

import jakarta.servlet.http.HttpServletRequest;
import lombok.AllArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController 
@RequestMapping("/api/customer/workers")
@AllArgsConstructor 
public class CustomerWorkerController {
    
    private final WorkerServiceClient workerServiceClient;
    private final SecurityUtils securityUtils;

    @GetMapping
    public ResponseEntity<?> getWorkers(
                    @RequestParam(defaultValue = "VERIFIED") String status, 
                    @RequestParam(defaultValue = "0") int page, 
                    @RequestParam(defaultValue = "50") int size,
                    HttpServletRequest request)
    {
        securityUtils.requireSession(request);

        if (page < 0 || size < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Page must be at least 0 and size must be at least 1.");
        }

        Object workers = workerServiceClient.getWorkers(status, page, size);

        return ResponseEntity.ok(workers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getWorkerById(@PathVariable Long id, HttpServletRequest request) {
        securityUtils.requireSession(request);

        Object worker = workerServiceClient.getWorkerById(id);
        if (worker == null) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(worker);
    }

}
