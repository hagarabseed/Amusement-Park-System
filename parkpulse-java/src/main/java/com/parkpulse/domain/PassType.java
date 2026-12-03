package com.parkpulse.domain;

import java.math.BigDecimal;

public enum PassType {
    REGULAR("50.00"), VIP_FASTPASS("75.00"), FAMILY("160.00");

    private final BigDecimal basePrice;
    PassType(String price) { this.basePrice = new BigDecimal(price); }
    public BigDecimal getBasePrice() { return basePrice; }
}
