package com.parkpulse.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.parkpulse.domain.PassType;
import com.parkpulse.dto.Dtos.MenuItemResponse;
import com.parkpulse.dto.Dtos.QuoteResponse;
import com.parkpulse.dto.Dtos.RideResponse;
import com.parkpulse.repository.MenuItemRepository;
import com.parkpulse.service.PosService;
import com.parkpulse.service.RideService;

/**
 * Read-only endpoints for the guest portal (no login). Nothing here exposes customer, staff or financial data:
 * only the ride list, the food menu and a ticket price preview.
 */
@RestController
@RequestMapping("/api/v1/public")
public class PublicController {
    private final RideService rideService;
    private final MenuItemRepository menuItemRepository;
    private final PosService posService;

    public PublicController(RideService rideService, MenuItemRepository menuItemRepository, PosService posService) {
        this.rideService = rideService;
        this.menuItemRepository = menuItemRepository;
        this.posService = posService;
    }

    @GetMapping("/rides")
    public List<RideResponse> rides() {
        return rideService.listRides(null);
    }

    @GetMapping("/menu")
    public List<MenuItemResponse> menu() {
        return menuItemRepository.findByAvailableTrue().stream().map(MenuItemResponse::from).toList();
    }

    @GetMapping("/tickets/quote")
    public QuoteResponse quote(@RequestParam PassType passType, @RequestParam(required = false) String promoCode) {
        return posService.quoteTicket(passType, promoCode);
    }
}
