



public class InitializeCustomerRequest {

    private Long id;
    private String firstName;
    private String lastName;
    private String phonenumber;
    private String email;

    Long getId(){
        return id;
    }

    String getFirstName(){
        return firstName;
    }

    String getLastname(){
        return lastName;
    }

    String getPhonenumber(){
        return phonenumber;
    }

    String getEmail(){
        return email;
    }

    void setId(Long id){
        this.id = id;
    }

    void setFirstName(String firstName){
        this.firstName = firstName;
    }

    void setLastname(String lastName){
        this.lastName = lastName;
    }

    void setPhonenumber(String phonenumber){
        this.phonenumber = phonenumber;
    }

    void setEmail(String email){
        this.email = email;
    }
}
