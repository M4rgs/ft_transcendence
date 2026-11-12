package com.moqaf.customer.entity.Customer;


import jakarta.persistence.*;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    private Long CustomerId;

    private String firstName;

    private String lastName;

    private String phoneNumber;

    private String email;

    private String photo;

    private String preferredLanguage;

    private Boolean verified;

    private LocalDate memberSince;

    private  Long profileCompletion;

    private Boolean firstTime = true;
}