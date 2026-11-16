package app.entity;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name= "bookings")
public class Booking {
    @Id
    private Long id;
        

    public Booking() {}

    public Booking(Long id){
        this.id = id;
    }

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

   
}