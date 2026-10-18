package app.controller;

import app.entity.Worker;
import app.repository.WorkerRepository;
import app.service.JwtService;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.Cookie;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/worker")
public class WorkerController{

    private final JwtService jwtService;
    private final WorkerRepository workerRepository;

    public WorkerController(WorkerRepository workerRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.workerRepository = workerRepository;
    }

    @PostMapping("/initialize")
    public ResponseEntity<String> initialize(HttpServletRequest request){

        Cookie[] cookies = request.getCookies();

        for (Cookie cookie : cookies){
            if ("SESSION".equals(cookie.getName()) 
                && jwtService.isValidateJwt(cookie.getValue())){

                    Long id = Long.parseLong(jwtService.getUserId(cookie.getValue()));

                    if (workerRepository.existsById(id))
                        return ResponseEntity.ok("already initialized hhh");
                    
                    Worker worker = new Worker(id, false, false);
                    workerRepository.save(worker);

                    return ResponseEntity.ok("initialized done ");

                }
        }

        return ResponseEntity.status(401).body("Something wrong in session id");

    }
}