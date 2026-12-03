package com.parkpulse.repository;

import java.math.BigDecimal;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.parkpulse.domain.ParkTransaction;
import com.parkpulse.domain.TransactionType;

public interface ParkTransactionRepository extends JpaRepository<ParkTransaction, Long> {
    @Query("SELECT COALESCE(SUM(t.netAmount), 0) FROM ParkTransaction t WHERE t.txType = :type")
    BigDecimal sumNetByType(@Param("type") TransactionType type);

    long countByStaffEmailIgnoreCase(String staffEmail);
}
