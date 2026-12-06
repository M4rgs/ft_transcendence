package app.entity;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name= "workers")
public class Worker {
    @Id
    private Long id;
        
    private String firstName;
    private String lastName;
    private String phone;
    private String email;

    private Boolean avaiable;

    private String verified;

    private String profession;

    private String location;
    private double latitude;
    private double longitude;


    private int experience;
    private int completedJobs;
    private Integer reliability = 0;
    private double rating = 0;
    private LocalDate createdAt;
    private String primarySkills;

    private double minimumRate;
    private double maximumRate;
    private double emergencyPrice = 0;

    private String about;

    private String avatar;

    private String certificatePath;

    private String nationalId;

    public Worker() {}

    public Worker(Long id, String verified){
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

    public String getAvatar(){
        return avatar;
    }

    public void setAvatar(String avatar){
        this.avatar = avatar;
    }

    public String getLastName(){
        return lastName;
    }

    public void setEmail(String email){
        this.email = email;
    }

    public String getEmail(){
        return email;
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

    public String getVerified(){
        return verified;
    }

    public void setVerified(String verified){
        this.verified = verified;
    }

    public Long getId(){
        return id;
    }

    public void setId(Long id){
        this.id = id;
    }

    public LocalDate getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDate createdAt) {
        this.createdAt = createdAt;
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

    public String getPrimarySkills() {
    return primarySkills;
    }

    public double getLatitude() {
        return latitude;
    }

    public double getLongitude() {
        return longitude;
    }

    public void setPrimarySkills(String primarySkills) {
        this.primarySkills = primarySkills;
    }
    public int getExperience() {
        return experience;
    }

    public void setExperience(int experience) {
        this.experience = experience;
    }

    public int getCompletedJobs() {
        return completedJobs;
    }

    public void setCompletedJobs(int completedJobs) {
        this.completedJobs = completedJobs;
    }

    public Integer getReliability() {
        return reliability;
    }

    public void setReliability(Integer reliability) {
        this.reliability = reliability;
    }

    public double getRating() {
        return rating;
    }

    public void setRating(double rating) {
        this.rating = rating;
    }

    public double getMinimumRate() {
        return minimumRate;
    }

    public void setMinimumRate(double minimumRate) {
        this.minimumRate = minimumRate;
    }

    public double getMaximumRate() {
        return maximumRate;
    }

    public void setMaximumRate(double maximumRate) {
        this.maximumRate = maximumRate;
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

    public void setAbout(String about){
        this.about = about;
    }
    
    public String getAbout(){
        return this.about;
    }

    public String getCertificatePath() {
        return certificatePath;
    }

    public void setCertificatePath(String certificatePath) {
        this.certificatePath = certificatePath;
    }

    public String getNationalId() {
        return nationalId;
    }

    public void setNationalId(String nationalId) {
        this.nationalId = nationalId;
    }
}
