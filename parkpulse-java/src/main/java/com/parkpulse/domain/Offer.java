package com.parkpulse.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "offers")
public class Offer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String code;
    @Column(nullable = false) private String title;
    @Column(name = "discount_percent", nullable = false) private int discountPercent;
    @Column(nullable = false) private boolean active = true;

    public Long getId() { return id; }
    public String getCode() { return code; }
    public void setCode(String v) { this.code = v; }
    public String getTitle() { return title; }
    public void setTitle(String v) { this.title = v; }
    public int getDiscountPercent() { return discountPercent; }
    public void setDiscountPercent(int v) { this.discountPercent = v; }
    public boolean isActive() { return active; }
    public void setActive(boolean v) { this.active = v; }
}
