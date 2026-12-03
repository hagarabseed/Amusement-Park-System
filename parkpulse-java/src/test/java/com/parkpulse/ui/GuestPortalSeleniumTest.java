package com.parkpulse.ui;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;

class GuestPortalSeleniumTest extends BaseSeleniumTest {

    @Test
    void homePageRendersLivePulseAndShows() {
        driver.get(baseUrl() + "/#/");

        WebElement heroTitle = visible(By.cssSelector(".hero h1"));
        assertTrue(heroTitle.getText().contains("Your night at the park"));
        assertTrue(driver.findElements(By.cssSelector("#shows .show")).size() >= 3);
    }

    @Test
    void attractionsPageFiltersRidesByCategory() {
        driver.get(baseUrl() + "/#/attractions");

        WebElement thrillChip = clickable(By.cssSelector("[data-fl='Thrill']"));
        thrillChip.click();

        assertTrue(visible(By.cssSelector("[data-fl='Thrill']")).getAttribute("class").contains("on"));
        assertTrue(driver.findElements(By.cssSelector(".rcard")).size() > 0);
    }

    @Test
    void guestCanCompleteTicketBookingAndReceiveEPass() {
        driver.get(baseUrl() + "/#/tickets");

        clickable(By.cssSelector("[data-p='VIP_FASTPASS']")).click();
        driver.findElement(By.id("qp")).click();
        driver.findElement(By.id("n1")).click();

        visible(By.id("nm")).sendKeys("Salma Ibrahim");
        driver.findElement(By.id("mb")).sendKeys("+201012345678");
        driver.findElement(By.id("em2")).sendKeys("salma.pass@example.com");
        driver.findElement(By.id("cf")).click();

        WebElement epassCode = visible(By.cssSelector("#root .epass .code"));
        assertTrue(epassCode.getText().startsWith("PP-"));
    }

    @Test
    void guestTicketFormRejectsInvalidEmailAddress() {
        driver.get(baseUrl() + "/#/tickets");

        clickable(By.id("n1")).click();
        visible(By.id("nm")).sendKeys("Salma");
        driver.findElement(By.id("mb")).sendKeys("01012345678");
        driver.findElement(By.id("em2")).sendKeys("invalid-email");
        driver.findElement(By.id("cf")).click();

        WebElement errorBox = visible(By.cssSelector(".err-box"));
        assertTrue(errorBox.getText().contains("Please add your name, email and mobile"));
    }

    @Test
    void guestCanPreOrderFoodAndFindItInMyPass() {
        driver.get(baseUrl() + "/#/food");

        clickable(By.cssSelector("[data-d='1']")).click();
        driver.findElement(By.id("fn")).sendKeys("Hagar Mahmoud");
        driver.findElement(By.id("fe")).sendKeys("hagar.order@example.com");
        driver.findElement(By.id("place")).click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getText().contains("Order placed"));

        driver.get(baseUrl() + "/#/pass");
        WebElement orderCard = visible(By.xpath("//article[contains(., 'GO-')]"));
        assertFalse(orderCard.getText().isBlank());
    }

    @Test
    void guestCanToggleDarkAndLightTheme() {
        driver.get(baseUrl() + "/#/");

        WebElement html = visible(By.tagName("html"));
        String initialTheme = html.getAttribute("data-theme");

        clickable(By.id("gth")).click();
        String toggledTheme = html.getAttribute("data-theme");

        assertFalse(initialTheme.equals(toggledTheme));
        assertEquals("light", toggledTheme);
    }
    @Test
    void homeFeedbackRejectsTooShortMessage() {
        driver.get(baseUrl() + "/#/");

        WebElement bodyArea = visible(By.cssSelector("#fb textarea[name='body']"));
        bodyArea.sendKeys("Short");
        driver.findElement(By.cssSelector("#fb button")).click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getAttribute("class").contains("err"));
        assertTrue(toast.getText().contains("a few words"));
    }
}