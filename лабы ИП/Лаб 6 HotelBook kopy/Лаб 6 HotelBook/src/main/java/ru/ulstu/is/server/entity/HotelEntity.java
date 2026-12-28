package ru.ulstu.is.server.entity;

import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "hotel")
public class HotelEntity extends BaseEntity {
    @Column(length = 150, nullable = false)
    private String name;
    @Column(length = 250, nullable = false)
    private String address;
    @Column(length = 100, nullable = false)
    private String city;
    @Column(nullable = false)
    private Double rating;
    @Column(length = 1000)
    private String description;
    @Column(length = 255)
    private String image;

    // Загруженное изображение отеля (файл в хранилище); поле image осталось для картинок из каталога клиента
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "image_id")
    private FileEntity imageFile;

    @OneToMany(mappedBy = "hotel", cascade = CascadeType.REMOVE)
    @OrderBy("id ASC")
    private Set<RoomEntity> rooms = new HashSet<>();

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

    public FileEntity getImageFile() {
        return imageFile;
    }

    public void setImageFile(FileEntity imageFile) {
        this.imageFile = imageFile;
    }

    public Set<RoomEntity> getRooms() {
        return rooms;
    }

    public void addRoom(RoomEntity room) {
        rooms.add(room);
        room.setHotel(this);
    }

    public void removeRoom(RoomEntity room) {
        rooms.remove(room);
        room.setHotel(null);
    }
}
