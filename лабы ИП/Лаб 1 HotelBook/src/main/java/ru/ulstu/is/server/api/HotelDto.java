package ru.ulstu.is.server.api;

public class HotelDto {
    private Integer id;
    private String name;
    private String address;
    private String city;
    private Double rating;
    private String description;
    private String image;

    public HotelDto() {
    }

    public HotelDto(
            Integer id,
            String name,
            String address,
            String city,
            Double rating,
            String description,
            String image) {
        this.id = id;
        this.name = name;
        this.address = address;
        this.city = city;
        this.rating = rating;
        this.description = description;
        this.image = image;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public Double getRating() {
        return rating;
    }

    public void setRating(Double rating) {
        this.rating = rating;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    @Override
    public String toString() {
        return "HotelDto [name=" + name +
                ", address=" + address +
                ", city=" + city +
                ", rating=" + rating +
                ", description=" + description +
                ", image=" + image + "]";
    }
}