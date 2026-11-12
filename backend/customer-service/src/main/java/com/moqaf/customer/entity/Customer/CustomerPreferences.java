package com.moqaf.customer.entity.Customer;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity 
@Table(name = "preferences")
@Getter
@Setter 
@AllArgsConstructor 
@NoArgsConstructor 
public class CustomerPreferences {
    
    @Id
    private Long id;

    private String CustomerId;

    private boolean emailNotifications;
    private boolean bookingReminders;
    private boolean messageNotifications;
    private boolean promotionalNotifications;
    private String  preferredContactMethod;
    
}
