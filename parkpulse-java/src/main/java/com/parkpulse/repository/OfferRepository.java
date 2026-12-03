package com.parkpulse.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.Offer;

public interface OfferRepository extends JpaRepository<Offer, Long> {
    Optional<Offer> findByCodeIgnoreCaseAndActiveTrue(String code);
}
