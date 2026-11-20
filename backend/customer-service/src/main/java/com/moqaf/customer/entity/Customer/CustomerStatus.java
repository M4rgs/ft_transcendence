package com.moqaf.customer.entity.Customer;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "customer_status")
@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
public class CustomerStatus {
    

    @Id 
    private Long id;

    private Long totalBookings;
    private Long completedBookings;
    private Long cancelledBookings;
    private Long totalSpending;
    private Long favorites;
    private Long reviews;
    private String status;
}
