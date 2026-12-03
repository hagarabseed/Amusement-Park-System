package com.parkpulse.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;

/** Previously the `tickets` table existed but nothing ever wrote to it. */
@Entity
@Table(name = "tickets")
public class Ticket {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "customer_id") private Customer customer;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "transaction_id") private ParkTransaction transaction;
    @Enumerated(EnumType.STRING) @Column(name = "pass_type", nullable = false) private PassType passType;
    @Column(name = "price_paid", nullable = false) private BigDecimal pricePaid;
    @Column(name = "issued_at", nullable = false, updatable = false) private LocalDateTime issuedAt = LocalDateTime.now();

    public Ticket() {}
    public Ticket(Customer customer, ParkTransaction transaction, PassType passType, BigDecimal pricePaid) {
        this.customer = customer; this.transaction = transaction; this.passType = passType; this.pricePaid = pricePaid;
    }
    public Long getId() { return id; }
    public PassType getPassType() { return passType; }
    public BigDecimal getPricePaid() { return pricePaid; }
    public LocalDateTime getIssuedAt() { return issuedAt; }
}
