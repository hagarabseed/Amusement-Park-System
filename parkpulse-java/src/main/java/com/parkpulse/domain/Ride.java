package com.parkpulse.domain;

import java.math.BigDecimal;

import jakarta.persistence.*;

@Entity
@Table(name = "rides")
public class Ride {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false, unique = true) private String name;
    @Enumerated(EnumType.STRING) @Column(nullable = false) private RideCategory category;
    @Column(nullable = false) private int capacity;
    @Column(name = "min_age", nullable = false) private int minAge;
    @Column(name = "min_height_m", nullable = false) private BigDecimal minHeightM;
    @Column(name = "need_maintenance", nullable = false) private boolean needMaintenance = false;
    @Column(name = "specific_details") private String specificDetails;

    public boolean isOperational() { return !needMaintenance; }

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String v) { this.name = v; }
    public RideCategory getCategory() { return category; }
    public void setCategory(RideCategory v) { this.category = v; }
    public int getCapacity() { return capacity; }
    public void setCapacity(int v) { this.capacity = v; }
    public int getMinAge() { return minAge; }
    public void setMinAge(int v) { this.minAge = v; }
    public BigDecimal getMinHeightM() { return minHeightM; }
    public void setMinHeightM(BigDecimal v) { this.minHeightM = v; }
    public boolean isNeedMaintenance() { return needMaintenance; }
    public void setNeedMaintenance(boolean v) { this.needMaintenance = v; }
    public String getSpecificDetails() { return specificDetails; }
    public void setSpecificDetails(String v) { this.specificDetails = v; }
}
