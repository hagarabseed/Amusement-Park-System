package com.parkpulse.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.Ride;

public interface RideRepository extends JpaRepository<Ride, Long> {
    boolean existsByNameIgnoreCase(String name);
    List<Ride> findByNameContainingIgnoreCase(String name);
    long countByNeedMaintenanceFalse();
}
