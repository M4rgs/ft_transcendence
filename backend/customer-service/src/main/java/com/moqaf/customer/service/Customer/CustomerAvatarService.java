package com.moqaf.customer.service.Customer;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.moqaf.customer.repository.CustomerRepository;

import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.beans.factory.annotation.Value;



import java.io.IOException;
import java.util.UUID;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.Files;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;

import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor
public class CustomerAvatarService {
    
    private final CustomerRepository customerRepository;
    @Value("${app.upload.dir}")
    private String uploadDir;

    @Transactional 
    public String uploadAvatar(Long customerId, MultipartFile file) {


        var customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));

        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please select an image");
        }

        if (file.getSize() > 2 * 1024 * 1024){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Image must be smaller than 2 MB");
        }

        String contentType = file.getContentType();

        String extension = switch (contentType == null ? "" : contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Invalid image format"
            );
        };

        String filename = UUID.randomUUID() + extension;

        Path customerDirectory = Paths.get(
            uploadDir, "avatars", "customers",
            customerId.toString()
        );

        try{
            Files.createDirectories(customerDirectory);
            Path destination = customerDirectory.resolve(filename);

            Files.copy(file.getInputStream(), destination);


            String oldPhoto = customer.getPhoto();

            customer.setPhoto("/api/customer/profile/avatar/" + filename);
            customer.setPhotoAdmin("/api/customer/profile/avatar/" + customerId + "/" + filename);

            customerRepository.save(customer);

            if (oldPhoto != null && !oldPhoto.isEmpty()) {

                Files.deleteIfExists(customerDirectory.resolve(oldPhoto));
            }

            return filename;

        } catch (IOException e) {
            
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR, "Failed to upload image"
            );
        }

    }

    @Transactional 
    public Resource getAvatar(Long customerId, String filename) {

        var customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Customer not found"));


        String savedPhoto = customer.getPhoto();

        if (savedPhoto == null || !savedPhoto.endsWith("/" + filename)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Avatar not found for this customer"
            );
        }

        Path avatarPath = Paths.get(
            uploadDir, 
            "avatars", 
            "customers",
            customerId.toString()
        ).resolve(filename).normalize();

        try {

            if (!Files.exists(avatarPath) || !Files.isRegularFile(avatarPath)) {
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Avatar file not found");
            }

            Resource resource =  new UrlResource(avatarPath.toUri());

            if (!resource.exists() || !resource.isReadable()){
                throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Avatar file not found or not readable");
            }
            
            return resource;

        }catch (IOException e){
            throw new ResponseStatusException(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Failed to read avatar",
                e
            );
        }
    }
}
