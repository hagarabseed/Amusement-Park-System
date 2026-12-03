package com.parkpulse.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.MenuItem;

public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    List<MenuItem> findByAvailableTrue();
}
