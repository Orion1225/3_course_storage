package ru.ulstu.is.server.api;

public class RoomDto {
    private Integer id;
    private Integer hotelId;
    private String type;
    private Integer capacity;
    private Double price;
    private Boolean available;
    private Integer availableCount;
    private String image;

    public RoomDto() {
    }

    public RoomDto(
            Integer id,
            Integer hotelId,
            String type,
            Integer capacity,
            Double price,
            Boolean available,
            Integer availableCount,
            String image) {
        this.id = id;
        this.hotelId = hotelId;
        this.type = type;
        this.capacity = capacity;
        this.price = price;
        this.available = available;
        this.availableCount = availableCount;
        this.image = image;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getHotelId() {
        return hotelId;
    }

    public void setHotelId(Integer hotelId) {
        this.hotelId = hotelId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public Boolean getAvailable() {
        return available;
    }

    public void setAvailable(Boolean available) {
        this.available = available;
    }

    public Integer getAvailableCount() {
        return availableCount;
    }

    public void setAvailableCount(Integer availableCount) {
        this.availableCount = availableCount;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    @Override
    public String toString() {
        return "RoomDto [hotelId=" + hotelId +
                ", type=" + type +
                ", capacity=" + capacity +
                ", price=" + price +
                ", available=" + available +
                ", availableCount=" + availableCount +
                ", image=" + image + "]";
    }
}