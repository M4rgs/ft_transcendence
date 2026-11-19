package app.model;



public class InitializeCustomerRequest {

    private Long id;
    private String firstName;
    private String lastname;
    private String phonenumber;
    private String email;

    public Long getId(){
        return id;
    }

    public String getFirstName(){
        return firstName;
    }

    public String getLastname(){
        return lastname;
    }

    public String getPhonenumber(){
        return phonenumber;
    }

    public String getEmail(){
        return email;
    }

    public void setId(Long id){
        this.id = id;
    }

    public void setFirstname(String firstName){
        this.firstName = firstName;
    }

    public void setLastname(String lastName){
        this.lastname = lastName;
    }

    public void setPhonenumber(String phonenumber){
        this.phonenumber = phonenumber;
    }

    public void setEmail(String email){
        this.email = email;
    }
}
