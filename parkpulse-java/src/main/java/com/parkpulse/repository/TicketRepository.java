package com.parkpulse.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.parkpulse.domain.Ticket;

public interface TicketRepository extends JpaRepository<Ticket, Long> {}
