package com.parkpulse.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.parkpulse.domain.Customer;
import com.parkpulse.domain.FoodOrder;
import com.parkpulse.domain.MenuItem;
import com.parkpulse.domain.Offer;
import com.parkpulse.domain.ParkTransaction;
import com.parkpulse.domain.PassType;
import com.parkpulse.domain.PaymentMethod;
import com.parkpulse.domain.Ticket;
import com.parkpulse.dto.Dtos.FoodCheckoutRequest;
import com.parkpulse.dto.Dtos.IssueTicketRequest;
import com.parkpulse.dto.Dtos.OrderLineRequest;
import com.parkpulse.dto.Dtos.TopUpRequest;
import com.parkpulse.dto.Dtos.TransactionResponse;
import com.parkpulse.exception.BusinessRuleException;
import com.parkpulse.repository.FoodOrderRepository;
import com.parkpulse.repository.MenuItemRepository;
import com.parkpulse.repository.OfferRepository;
import com.parkpulse.repository.ParkTransactionRepository;
import com.parkpulse.repository.TicketRepository;

@ExtendWith(MockitoExtension.class)
class PosServiceTest {
    @Mock private CustomerService customerService;
    @Mock private OfferRepository offerRepository;
    @Mock private MenuItemRepository menuItemRepository;
    @Mock private ParkTransactionRepository txRepository;
    @Mock private TicketRepository ticketRepository;
    @Mock private FoodOrderRepository foodOrderRepository;
    @Mock private AuditService auditService;
    @InjectMocks private PosService posService;

    private Customer customer;

    @BeforeEach
    void setUp() {
        customer = new Customer();
        customer.setId(1L);
        customer.setFullName("Sara Mahmoud");
        customer.setWristbandBalance(new BigDecimal("100.00"));
        customer.setLoyaltyPoints(10);
        lenient().when(customerService.getCustomerEntity(1L)).thenReturn(customer);
        lenient().when(txRepository.save(any(ParkTransaction.class))).thenAnswer(i -> i.getArgument(0));
    }

    private Offer offer(String code, int percent) {
        Offer o = new Offer();
        o.setCode(code);
        o.setDiscountPercent(percent);
        return o;
    }

    @Test
    void ticketWithPromoDeductsBalanceAwardsPointsAndStoresTicket() {
        when(offerRepository.findByCodeIgnoreCaseAndActiveTrue("SUMMER20")).thenReturn(Optional.of(offer("SUMMER20", 20)));

        TransactionResponse res = posService.issueTicket(
                new IssueTicketRequest(1L, PassType.REGULAR, PaymentMethod.WRISTBAND, "SUMMER20"));

        assertEquals(new BigDecimal("40.00"), res.netAmount());
        assertEquals(new BigDecimal("60.00"), customer.getWristbandBalance());
        assertEquals(14, customer.getLoyaltyPoints());
        verify(ticketRepository).save(any(Ticket.class));   // the old code never stored the ticket
    }

    @Test
    void insufficientBalanceFailsAndPersistsNothing() {
        BusinessRuleException ex = assertThrows(BusinessRuleException.class, () -> posService.issueTicket(
                new IssueTicketRequest(1L, PassType.FAMILY, PaymentMethod.WRISTBAND, null)));
        assertEquals(new BigDecimal("100.00"), customer.getWristbandBalance());
        verify(txRepository, never()).save(any());
    }

    @Test
    void hundredPercentPromoIsFreeAndDoesNotBreak() {
        when(offerRepository.findByCodeIgnoreCaseAndActiveTrue("FREE")).thenReturn(Optional.of(offer("FREE", 100)));
        TransactionResponse res = posService.issueTicket(
                new IssueTicketRequest(1L, PassType.REGULAR, PaymentMethod.WRISTBAND, "FREE"));
        assertEquals(new BigDecimal("0.00"), res.netAmount());
        assertEquals(new BigDecimal("100.00"), customer.getWristbandBalance());
    }

    @Test
    void cashTicketDoesNotTouchWallet() {
        posService.issueTicket(new IssueTicketRequest(1L, PassType.VIP_FASTPASS, PaymentMethod.CASH, null));
        assertEquals(new BigDecimal("100.00"), customer.getWristbandBalance());
        assertEquals(17, customer.getLoyaltyPoints());   // 10 + 75/10
    }

    @Test
    void topUpCreditsAndAwardsOnePointPerTwenty() {
        TransactionResponse res = posService.topUpWristband(new TopUpRequest(1L, new BigDecimal("50.00")));
        assertEquals(new BigDecimal("150.00"), res.updatedBalance());
        assertEquals(12, res.updatedLoyaltyPoints());
    }

    @Test
    void foodCheckoutStoresOrderLines() {
        MenuItem burger = new MenuItem();
        burger.setId(1L);
        burger.setName("Burger Meal");
        burger.setPrice(new BigDecimal("40.00"));
        burger.setAvailable(true);
        when(menuItemRepository.findById(1L)).thenReturn(Optional.of(burger));

        TransactionResponse res = posService.checkoutFoodOrder(new FoodCheckoutRequest(
                1L, PaymentMethod.WRISTBAND, null, List.of(new OrderLineRequest(1L, 2))));

        assertEquals(new BigDecimal("80.00"), res.netAmount());
        assertEquals(new BigDecimal("20.00"), customer.getWristbandBalance());
        assertEquals(15, customer.getLoyaltyPoints());   // 10 + 80/15
        verify(foodOrderRepository).save(any(FoodOrder.class));
    }

    @Test
    void unavailableMenuItemRejected() {
        MenuItem soda = new MenuItem();
        soda.setId(2L);
        soda.setName("Fresh Soda");
        soda.setPrice(new BigDecimal("50.00"));
        soda.setAvailable(false);
        when(menuItemRepository.findById(2L)).thenReturn(Optional.of(soda));
        assertThrows(BusinessRuleException.class, () -> posService.checkoutFoodOrder(new FoodCheckoutRequest(
                1L, PaymentMethod.CASH, null, List.of(new OrderLineRequest(2L, 1)))));
    }
}
