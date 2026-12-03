package com.parkpulse.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.parkpulse.core.Wallet;

import jakarta.persistence.*;

@Entity
@Table(name = "customers")
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Optimistic lock: two simultaneous purchases can no longer both spend the same balance. */
    @Version
    private Long version;

    @Column(name = "full_name", nullable = false) private String fullName;
    @Column(nullable = false, unique = true) private String email;
    @Column(nullable = false, unique = true) private String phone;
    @Column(name = "wristband_balance", nullable = false) private BigDecimal wristbandBalance = BigDecimal.ZERO;
    @Column(name = "loyalty_points", nullable = false) private int loyaltyPoints = 0;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();

    public void creditBalance(BigDecimal amount) { this.wristbandBalance = Wallet.credit(wristbandBalance, amount); }
    public void debitBalance(BigDecimal amount) { this.wristbandBalance = Wallet.debit(wristbandBalance, amount); }
    public void addLoyaltyPoints(int points) { if (points > 0) this.loyaltyPoints += points; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getVersion() { return version; }
    public String getFullName() { return fullName; }
    public void setFullName(String v) { this.fullName = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { this.email = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { this.phone = v; }
    public BigDecimal getWristbandBalance() { return wristbandBalance; }
    public void setWristbandBalance(BigDecimal v) { this.wristbandBalance = v; }
    public int getLoyaltyPoints() { return loyaltyPoints; }
    public void setLoyaltyPoints(int v) { this.loyaltyPoints = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
