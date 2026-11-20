package com.moqaf.customer.controller.CustomerWorker;

import com.moqaf.customer.service.Client.WorkerServiceClient;

import lombok.AllArgsConstructor;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

@RestController 
@RequestMapping("/api/customer/workers")
@AllArgsConstructor 
public class CustomerWorkerController {
    
    private final WorkerServiceClient workerServiceClient;

    @GetMapping
    public ResponseEntity<?> getWorkers(
                    @RequestParam(defaultValue = "VERIFIED") String status, 
                    @RequestParam(defaultValue = "0") int page, 
                    @RequestParam(defaultValue = "50") int size) 
    {
        Object workers = workerServiceClient.getWorkers(status, page, size);

        return ResponseEntity.ok(workers);
    }

    @GetMapping ("/{id}")
    public ResponseEntity<?> getWorkerById(@PathVariable Long id) {
        Object worker = workerServiceClient.getWorkerById(id);
        if (worker == null) {
            return ResponseEntity.notFound().build();
        }
        
        return ResponseEntity.ok(worker);
    }

}
