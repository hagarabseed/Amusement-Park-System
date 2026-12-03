package com.parkpulse.core;

import java.math.BigDecimal;
import java.util.Locale;

import com.parkpulse.exception.BusinessRuleException;

/** Wristband wallet arithmetic. Pure functions, easy to test. */
public final class Wallet {
    private Wallet() {}

    public static BigDecimal credit(BigDecimal balance, BigDecimal amount) {
        if (amount.signum() <= 0) {
            throw new BusinessRuleException("Amount must be positive");
        }
        return PricingRules.money(balance.add(amount));
    }

    public static BigDecimal debit(BigDecimal balance, BigDecimal amount) {
        if (amount.signum() < 0) {
            throw new BusinessRuleException("Amount cannot be negative");
        }
        if (balance.compareTo(amount) < 0) {
            // Locale.ROOT: the old code used the JVM default locale, which prints Arabic-Indic digits on an Arabic JVM.
            throw new BusinessRuleException(String.format(Locale.ROOT,
                    "Insufficient wristband balance. Required: $%.2f, Available: $%.2f", amount, balance));
        }
        return PricingRules.money(balance.subtract(amount));
    }
}
