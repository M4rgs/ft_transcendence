
package app.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CompanyRequest {

    @NotBlank
    @Size(max = 100)
    private String name;

    @NotBlank
    @Pattern(regexp = "Construction|Real estate|Manufacturing|Services|Other")
    private String type;

    @NotBlank
    @Pattern(regexp = "^\\+[0-9]{8,15}$")
    private String phone;

    @NotBlank
    @Size(max = 255)
    private String location;

    @NotBlank
    @Pattern(regexp = "1-10|11-50|51-200|200\\+")
    private String size;

    public CompanyRequest() {
    }

    public String getName() {
        return name;
    }

    public String getType() {
        return type;
    }

    public String getPhone() {
        return phone;
    }

    public String getLocation() {
        return location;
    }

    public String getSize() {
        return size;
    }

    public void setName(String name) {
        this.name = name;
    }

    public void setType(String type) {
        this.type = type;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public void setSize(String size) {
        this.size = size;
    }
}
