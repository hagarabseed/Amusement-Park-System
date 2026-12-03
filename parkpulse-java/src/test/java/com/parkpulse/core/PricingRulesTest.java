package com.parkpulse.core;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.math.BigDecimal;

import org.junit.jupiter.api.Test;

import com.parkpulse.exception.BusinessRuleException;

class PricingRulesTest {

    @Test
    void twentyPercentOffRegularPass() {
        BigDecimal d = PricingRules.discount(new BigDecimal("50.00"), 20);
        assertEquals(new BigDecimal("10.00"), d);
        assertEquals(new BigDecimal("40.00"), PricingRules.net(new BigDecimal("50.00"), d));
    }

    @Test
    void fullDiscountGivesZeroNetNotNegative() {
        BigDecimal d = PricingRules.discount(new BigDecimal("50.00"), 100);
        assertEquals(new BigDecimal("0.00"), PricingRules.net(new BigDecimal("50.00"), d));
    }

    @Test
    void discountPercentOutOfRangeRejected() {
        assertThrows(IllegalArgumentException.class, () -> PricingRules.discount(BigDecimal.TEN, 101));
        assertThrows(IllegalArgumentException.class, () -> PricingRules.discount(BigDecimal.TEN, -1));
    }

    @Test
    void loyaltyPointsRoundDown() {
        assertEquals(4, PricingRules.points(new BigDecimal("40.00"), PricingRules.TICKET_POINTS_PER));
        assertEquals(2, PricingRules.points(new BigDecimal("50.00"), PricingRules.TOPUP_POINTS_PER));
        assertEquals(5, PricingRules.points(new BigDecimal("80.00"), PricingRules.FOOD_POINTS_PER));
        assertEquals(0, PricingRules.points(new BigDecimal("9.99"), PricingRules.TICKET_POINTS_PER));
    }

    @Test
    void walletDebitAndCredit() {
        assertEquals(new BigDecimal("60.00"), Wallet.debit(new BigDecimal("100.00"), new BigDecimal("40.00")));
        assertEquals(new BigDecimal("150.00"), Wallet.credit(new BigDecimal("100.00"), new BigDecimal("50")));
    }

    @Test
    void walletRejectsOverdraftWithAsciiDigits() {
        BusinessRuleException ex = assertThrows(BusinessRuleException.class,
                () -> Wallet.debit(new BigDecimal("100.00"), new BigDecimal("160.00")));
        assertTrue(ex.getMessage().contains("Required: $160.00, Available: $100.00"));
    }
}
