package com.parkpulse.domain;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.*;

/** Previously `food_orders` / `food_order_items` existed but the purchased items were never stored. */
@Entity
@Table(name = "food_orders")
public class FoodOrder {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "customer_id") private Customer customer;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "transaction_id") private ParkTransaction transaction;
    @Column(name = "total_amount", nullable = false) private BigDecimal totalAmount;
    @Column(name = "created_at", nullable = false, updatable = false) private LocalDateTime createdAt = LocalDateTime.now();
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true) private List<FoodOrderItem> items = new ArrayList<>();

    public FoodOrder() {}
    public FoodOrder(Customer customer, ParkTransaction transaction, BigDecimal totalAmount) {
        this.customer = customer; this.transaction = transaction; this.totalAmount = totalAmount;
    }
    public void addItem(MenuItem menuItem, int quantity, BigDecimal unitPrice) {
        items.add(new FoodOrderItem(this, menuItem, quantity, unitPrice));
    }
    public Long getId() { return id; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public List<FoodOrderItem> getItems() { return items; }
}
