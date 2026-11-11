package app.entity


import jakarta.persistence.*;

@Entity
@Table(name = "customer")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Customer {

    @Id
    private Long id;

    private String firstName;

    private String lastName;

    private String phoneNumber;

    private String email;

    private String photo;

    private String preferredLanguage;

    private Booledn verified;


}