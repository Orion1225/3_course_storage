package ru.ulstu.is.server.entity;

import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "room")
public class RoomEntity extends BaseEntity {
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "hotel_id", nullable = false)
    private HotelEntity hotel;
    @Column(length = 100, nullable = false)
    private String type;
    @Column(nullable = false)
    private Integer capacity;
    @Column(nullable = false)
    private Double price;
    @Column(nullable = false)
    private Boolean available;
    @Column(nullable = false)
    private Integer availableCount;
    @Column(length = 500)
    private String image;

    // Загруженное изображение номера (файл в хранилище); поле image осталось для старых путей /uploads/...
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_id")
    private FileEntity imageFile;

    @OneToMany(mappedBy = "room", cascade = CascadeType.REMOVE)
    @OrderBy("id ASC")
    private Set<BookingEntity> bookings = new HashSet<>();

    public RoomEntity() {
    }

    public HotelEntity getHotel() {
        return hotel;
    }

    public void setHotel(HotelEntity hotel) {
        this.hotel = hotel;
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

    public FileEntity getImageFile() {
        return imageFile;
    }

    public void setImageFile(FileEntity imageFile) {
        this.imageFile = imageFile;
    }

    public Set<BookingEntity> getBookings() {
        return bookings;
    }

    public void addBooking(BookingEntity booking) {
        bookings.add(booking);
        booking.setRoom(this);
    }

    public void removeBooking(BookingEntity booking) {
        bookings.remove(booking);
        booking.setRoom(null);
    }
}
