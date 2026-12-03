package com.parkpulse.domain;

import java.math.BigDecimal;

import jakarta.persistence.*;

@Entity
@Table(name = "menu_items")
public class MenuItem {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String name;
    @Enumerated(EnumType.STRING) @Column(name = "item_type", nullable = false) private ItemType itemType;
    @Column(name = "sub_category", nullable = false) private String subCategory;
    @Column(nullable = false) private BigDecimal price;
    @Column(nullable = false) private boolean available = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String v) { this.name = v; }
    public ItemType getItemType() { return itemType; }
    public void setItemType(ItemType v) { this.itemType = v; }
    public String getSubCategory() { return subCategory; }
    public void setSubCategory(String v) { this.subCategory = v; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal v) { this.price = v; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean v) { this.available = v; }
}
