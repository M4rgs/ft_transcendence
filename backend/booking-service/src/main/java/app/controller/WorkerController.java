package app.controller;

import app.entity.Booking;
import app.repository.BookingRepository;
import app.service.JwtService;

import java.time.LocalDate;

import org.springframework.http.ResponseEntity;

import java.util.List;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/booking")
public class BookingController{

    private final JwtService jwtService;
    private final BookingRepository bookingRepository;

    public BookingController(BookingRepository bookingRepository, JwtService jwtService) {
        this.jwtService = jwtService;
        this.bookingRepository = bookingRepository;
        this.bookingSlotRepository = bookingSlotRepository;
    }

    @PostMapping("/create")
    public ResponseEntity<String> creatBooking() {

      
    }


}
