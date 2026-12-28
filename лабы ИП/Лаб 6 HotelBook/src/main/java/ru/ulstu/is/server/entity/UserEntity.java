package ru.ulstu.is.server.entity;

import java.util.HashSet;
import java.util.Set;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class UserEntity extends BaseEntity {
    @Column(length = 100, nullable = false)
    private String firstName;
    @Column(length = 100, nullable = false)
    private String lastName;
    @Column(length = 254, nullable = false)
    private String email;
    @Column(length = 20, nullable = false)
    private String phone;

    // Учётная запись, которой принадлежит профиль гостя (заполняется при регистрации);
    // у гостей, добавленных администратором, значение пустое
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", unique = true)
    private AccountEntity account;

    @OneToMany(mappedBy = "user", cascade = CascadeType.REMOVE)
    @OrderBy("id ASC")
    private Set<BookingEntity> bookings = new HashSet<>();

    public UserEntity() {
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public AccountEntity getAccount() {
        return account;
    }

    public void setAccount(AccountEntity account) {
        this.account = account;
    }

    public Set<BookingEntity> getBookings() {
        return bookings;
    }

    public void addBooking(BookingEntity booking) {
        bookings.add(booking);
        booking.setUser(this);
    }

    public void removeBooking(BookingEntity booking) {
        bookings.remove(booking);
        booking.setUser(null);
    }
}
