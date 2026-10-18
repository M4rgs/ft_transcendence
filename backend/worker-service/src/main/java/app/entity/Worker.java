package app.entity;
import jakarta.persistence.*;

@Entity
@Table(name= "workers")
public class Worker {
    @Id
    private Long id;

    private Boolean avaiable;

    private Boolean verified;

    public Worker() {}

    public Worker(Long id, Boolean avaiable, Boolean verified){
        this.avaiable = avaiable;
        this.verified = verified;
        this.id = id;
    }

    public Boolean getAvaiable(){
        return avaiable;
    }

    public void setAvaiable(Boolean avaiable){
        this.avaiable = avaiable;
    }

    public Boolean getVerified(){
        return verified;
    }

    public void setVerified(Boolean verified){
        this.verified = verified;
    }

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }
}