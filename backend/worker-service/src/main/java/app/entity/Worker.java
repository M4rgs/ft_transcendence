package app.entity;
import jakarta.persistence.*;

@Entity
@Table(name= "workers")
public class Worker {
    @Id
    private Long id;
        
    private String firstName;
    private String lastName;
    private String phone;

    private Boolean avaiable;

    private Boolean verified;

    private String profession;

    private String location;
    private double latitude;
    private double longitude;


    private int experienceTime = 0;
    private int completedJobs = 0;
    private double rating = 0;
    private String skills;

    private double startingPrice = 0;
    private double hourlyPrice = 0;
    private double emergencyPrice = 0;

    public Worker() {}

    public Worker(Long id, Boolean verified){
        this.id = id;
        this.verified = verified;
    }

    public void setFirstName(String firstName){
        this.firstName = firstName;
    }

    public String getFirstName(){
        return firstName;
    }

    public void setLastName(String lastName){
        this.lastName = lastName;
    }

    public String getLastName(){
        return lastName;
    }

    public void setPhone(String phone){
        this.phone = phone;
    }

    public String getPhone(){
        return phone;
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

    public String getProfession() {
    return profession;
    }

    public void setProfession(String profession) {
        this.profession = profession;
    }

    public void setLatitude(double latitude) {
        this.latitude = latitude;
    }

    public void setLongitude(double longitude) {
        this.longitude = longitude;
    }

    public String getSkills() {
    return skills;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public void setSkills(String skills) {
        this.skills = skills;
    }
    public int getExperienceTime() {
        return experienceTime;
    }

    public void setExperienceTime(int experienceTime) {
        this.experienceTime = experienceTime;
    }

    public int getCompletedJobs() {
        return completedJobs;
    }

    public void setCompletedJobs(int completedJobs) {
        this.completedJobs = completedJobs;
    }

    public double getRating() {
        return rating;
    }

    public void setRating(double rating) {
        this.rating = rating;
    }

    public double getStartingPrice() {
        return startingPrice;
    }

    public void setStartingPrice(double startingPrice) {
        this.startingPrice = startingPrice;
    }

    public double getHourlyPrice() {
        return hourlyPrice;
    }

    public void setHourlyPrice(double hourlyPrice) {
        this.hourlyPrice = hourlyPrice;
    }

    public double getEmergencyPrice() {
        return emergencyPrice;
    }

    public void setEmergencyPrice(double emergencyPrice) {
        this.emergencyPrice = emergencyPrice;
    }

    public void setLocation(String location){
        this.location = location;
    }

    public String getLocation(){
        return this.location;
    }
}