package com.moqaf.customer.controller.Customer;

import com.moqaf.customer.service.Customer.CustomerProfileService;
import com.moqaf.customer.dto.Response.CustomerProfileResponse;
import com.moqaf.customer.dto.Request.UpdateCustomerProfileRequest;
import com.moqaf.customer.service.Customer.updateCustomerProfileService;
import com.moqaf.customer.service.Customer.CustomerAvatarService;
import com.moqaf.customer.service.Customer.CustomerGpsAddressService;
import com.moqaf.customer.service.Customer.CustomerGpsAddressService.Coordinates;
import jakarta.validation.Valid;
import com.moqaf.customer.service.SecurityUtils;

import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;  
import org.springframework.http.MediaTypeFactory;
import java.nio.file.Files;
import java.nio.file.Path;

import org.springframework.core.io.Resource;

import java.util.Map;

@RestController 
@RequestMapping("/api/customer")
@RequiredArgsConstructor 
public class CustomerProfileController {
    
    private final SecurityUtils securityUtils;  
    private final CustomerProfileService customerProfileService;
    private final updateCustomerProfileService updateCustomerProfileService;
    private final CustomerAvatarService customerAvatarService;
    private final CustomerGpsAddressService customerGpsAddressService;

    @PostMapping(value = "/addresses/from-gps", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<?> saveFirstGpsAddress(@Valid @RequestBody Coordinates coordinates,
                                                 HttpServletRequest request) {
        Long customerId = securityUtils.extractCustomerId(request);
        if (customerId == null) {
            return ResponseEntity.status(401).build();
        }

        customerGpsAddressService.saveFirstAddress(customerId, coordinates);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/profile")
    public ResponseEntity<?> getCustomerProfile(HttpServletRequest request) {
        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).body("Unauthorized: Customer ID not found in token");
        }

        CustomerProfileResponse profileResponse = customerProfileService.getProfile(customerId);
        return ResponseEntity.ok(profileResponse);
    }

    @GetMapping("/profile/summary")
    public ResponseEntity<?> getAccountSummary(HttpServletRequest request) {
        Long customerId = securityUtils.extractCustomerId(request);
        if (customerId == null) {
            return ResponseEntity.status(401).build();
        }

        return ResponseEntity.ok(customerProfileService.getAccountSummary(
                customerId, securityUtils.getSessionToken(request)));
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateCustomerProfile(@Valid @RequestBody UpdateCustomerProfileRequest requestDto, HttpServletRequest request) {

        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).body("Unauthorized: Customer ID not found in token");
        }

        CustomerProfileResponse profileResponse = updateCustomerProfileService.updateProfile(customerId, requestDto);
        return ResponseEntity.ok(profileResponse);
    }

    @PostMapping(
        value = "/profile/avatar",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> uploadAvatar(@RequestParam("file") MultipartFile file, HttpServletRequest request) {
        
        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).body("Unauthorized: Customer ID not found in token");
        }

        String filename = customerAvatarService.uploadAvatar(customerId, file);

        return ResponseEntity.ok(Map.of("photo", filename));
    }

    @GetMapping("/profile/avatar/{filename}")
    public ResponseEntity<Resource> getAvatar(@PathVariable String filename, HttpServletRequest request) {
        Long customerId = securityUtils.extractCustomerId(request);

        if (customerId == null) {
            return ResponseEntity.status(401).build();
        }

       Resource avatar = customerAvatarService.getAvatar(customerId, filename);

        String contentType;

        try{
            contentType = Files.probeContentType(Path.of(filename));

        }catch (Exception e) {

            contentType = null;
        }

        MediaType mediaType = contentType != null ? MediaType.parseMediaType(contentType) : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(avatar);
    }

    @GetMapping("/profile/avatar/{customerId}/{filename}")
    public ResponseEntity<Resource> getAvatarForStaff(@PathVariable Long customerId, @PathVariable String filename,
                                                       HttpServletRequest request) {
        securityUtils.requireAdminOrWorker(request);

        Resource avatar = customerAvatarService.getAvatar(customerId, filename);
        
        MediaType mediaType = MediaTypeFactory.getMediaType(filename).orElse(MediaType.APPLICATION_OCTET_STREAM);

        return ResponseEntity.ok()
                .contentType(mediaType)
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(avatar);
    }
}
