package com.moqaf.customer.entity.Customer;


import com.moqaf.customer.entity.Customer.CustomerAddresses;

import jakarta.persistence.*;
import java.time.LocalDate;

import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.ArrayList;
import java.util.List;


@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    private Long customerId;

    private String firstName;

    private String lastName;

    private String phoneNumber;

    private String email;

    private String photo;

    private String photoAdmin;

    private String preferredLanguage;

    private Boolean verified;

    private LocalDate memberSince;

    private  int profileCompletion;

    private Boolean firstTime = true;


    @OneToMany(
        mappedBy = "customer",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    List<CustomerAddresses> customerAddresses = new ArrayList<>();
}