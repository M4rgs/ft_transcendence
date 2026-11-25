package com.moqaf.customer.entity.Customer;


import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Setter;
import lombok.Getter;
import lombok.NoArgsConstructor;
import jakarta.persistence.Id; 
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;


@Entity
@Table(name = "customer_favorites",
        uniqueConstraints =
        { @UniqueConstraint(columnNames = {"customer_id", "worker_id"})}
)
@Setter 
@Getter
@AllArgsConstructor 
@NoArgsConstructor 
public class CustomerFavorite {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long favoriteId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "worker_id", nullable = false)
    private Long workerId;

    private LocalDateTime createdAt = LocalDateTime.now();

}
