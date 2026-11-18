package com.moqaf.customer.entity.Customer;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@Table(name = "customer_preferences")
@Getter
@Setter 
@AllArgsConstructor 
@NoArgsConstructor 
public class CustomerPreferences {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "customer_id", unique = true, nullable = false)
    private Long customerId;

    private boolean emailNotifications;
    private boolean bookingReminders;
    private boolean messageNotifications;
    private boolean promotionalNotifications;
    private String  preferredContactMethod;
    
}
