package app.controller;

import app.entity.Worker;
import app.repository.WorkerRepository;
import app.service.JwtService;
import app.service.JobsService;


import java.util.stream.Collectors;

import app.dto.BookingResponse;
import app.client.BookingClient;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
import java.util.List;

@RestController
@RequestMapping("/api/worker")
public class JobsController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;
    private final JobsService jobsService;
    private final BookingClient bookingClient;

    public  JobsController(JwtService jwtService,WorkerRepository workerRepository,JobsService jobsService,BookingClient bookingClient){
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
        this.jobsService = jobsService;
        this.bookingClient = bookingClient;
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

        Map<String, Object> response = jobsService.getYearlyJobs(id, token, year);

        return ResponseEntity.ok(response);
    }

    @GetMapping("/profile/getAllJobs")
    public ResponseEntity<?> getIncommingJobs(@CookieValue(value = "SESSION", required = false) String token) {
        if (token == null || !jwtService.isValidateJwt(token))
            return ResponseEntity.status(401).body("Not authenticated");

        Long id = Long.parseLong(jwtService.getUserId(token));
        Worker worker = workerRepository.findById(id).orElse(null);

        if (worker == null)
            return ResponseEntity.status(404).body("Worker not found");

        if ("PENDING".equals(worker.getVerified()) || "REJECTED".equals(worker.getVerified()))
            return ResponseEntity.status(403).body("Worker is not Verified");

        List<BookingResponse> bookings = bookingClient.getBookingsByWorker(token);
         return ResponseEntity.ok(bookings);
        // return ResponseEntity.ok(fillCustomerIntoJobs(bookings));
    }
    
    // private List<JobWithCustomer> fillCustomerIntoJobs(List<BookingResponse> bookings) {
    //     if (bookings.isEmpty())
    //         return List.of();

    //     List<Long> customerIds = bookings.stream()
    //         .map(BookingResponse::customerId)
    //         .distinct()
    //         .toList();

    //     List<CustomerInfo> customers = customerClient.getCustomersByUserIds(customerIds);

    //     Map<Long, CustomerInfo> customerMap = customers.stream()
    //         .collect(Collectors.toMap(CustomerInfo::userId, c -> c));

    //     return bookings.stream()
    //         .map(b -> new JobWithCustomer(b, customerMap.get(b.customerId())))
    //         .toList();
    // }
}