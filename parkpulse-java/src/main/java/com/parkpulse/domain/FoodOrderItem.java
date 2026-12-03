package com.parkpulse.domain;

import java.math.BigDecimal;

import jakarta.persistence.*;

@Entity
@Table(name = "food_order_items")
public class FoodOrderItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "order_id") private FoodOrder order;
    @ManyToOne(fetch = FetchType.LAZY, optional = false) @JoinColumn(name = "menu_item_id") private MenuItem menuItem;
    @Column(nullable = false) private int quantity;
    @Column(name = "unit_price", nullable = false) private BigDecimal unitPrice;

    public FoodOrderItem() {}
    public FoodOrderItem(FoodOrder order, MenuItem menuItem, int quantity, BigDecimal unitPrice) {
        this.order = order; this.menuItem = menuItem; this.quantity = quantity; this.unitPrice = unitPrice;
    }
    public Long getId() { return id; }
    public int getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
}
