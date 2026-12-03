package com.parkpulse.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.DutyStatus;
import com.parkpulse.domain.StaffUser;

public interface StaffUserRepository extends JpaRepository<StaffUser, Long> {
    Optional<StaffUser> findByEmailIgnoreCase(String email);
    long countByDutyStatus(DutyStatus status);
}
