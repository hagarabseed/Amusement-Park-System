package com.parkpulse.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.FoodOrder;

public interface FoodOrderRepository extends JpaRepository<FoodOrder, Long> {}
