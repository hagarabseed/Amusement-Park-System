package com.parkpulse.core;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** All money / loyalty rules in one framework-free place. */
public final class PricingRules {
    private PricingRules() {}

    public static final int TOPUP_POINTS_PER = 20;   // 1 point per 20 currency units topped up
    public static final int TICKET_POINTS_PER = 10;  // 1 point per 10 spent on tickets
    public static final int FOOD_POINTS_PER = 15;    // 1 point per 15 spent on food

    public static BigDecimal money(BigDecimal v) {
        return v.setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal discount(BigDecimal gross, int percent) {
        if (percent < 0 || percent > 100) {
            throw new IllegalArgumentException("Discount percent must be between 0 and 100");
        }
        return gross.multiply(BigDecimal.valueOf(percent))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    public static BigDecimal net(BigDecimal gross, BigDecimal discount) {
        return money(gross.subtract(discount));
    }

    public static int points(BigDecimal amount, int perPoints) {
        return amount.divide(BigDecimal.valueOf(perPoints), 0, RoundingMode.DOWN).intValue();
    }
}
