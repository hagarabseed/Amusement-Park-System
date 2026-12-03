package com.parkpulse.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import jakarta.persistence.*;

@Entity
@Table(name = "transactions")
public class ParkTransaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "customer_id") private Customer customer;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "offer_id") private Offer offer;
    @Column(name = "staff_email", nullable = false) private String staffEmail;
    @Enumerated(EnumType.STRING) @Column(name = "tx_type", nullable = false) private TransactionType txType;
    @Enumerated(EnumType.STRING) @Column(name = "payment_method", nullable = false) private PaymentMethod paymentMethod;
    @Column(name = "gross_amount", nullable = false) private BigDecimal grossAmount;
    @Column(name = "discount_amount", nullable = false) private BigDecimal discountAmount = BigDecimal.ZERO;
    @Column(name = "net_amount", nullable = false) private BigDecimal netAmount;
    @Column(name = "points_earned", nullable = false) private int pointsEarned;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId() { return id; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer v) { this.customer = v; }
    public Offer getOffer() { return offer; }
    public void setOffer(Offer v) { this.offer = v; }
    public String getStaffEmail() { return staffEmail; }
    public void setStaffEmail(String v) { this.staffEmail = v; }
    public TransactionType getTxType() { return txType; }
    public void setTxType(TransactionType v) { this.txType = v; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public void setPaymentMethod(PaymentMethod v) { this.paymentMethod = v; }
    public BigDecimal getGrossAmount() { return grossAmount; }
    public void setGrossAmount(BigDecimal v) { this.grossAmount = v; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal v) { this.discountAmount = v; }
    public BigDecimal getNetAmount() { return netAmount; }
    public void setNetAmount(BigDecimal v) { this.netAmount = v; }
    public int getPointsEarned() { return pointsEarned; }
    public void setPointsEarned(int v) { this.pointsEarned = v; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
