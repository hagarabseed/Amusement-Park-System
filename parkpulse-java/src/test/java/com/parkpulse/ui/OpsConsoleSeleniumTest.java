package com.parkpulse.ui;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.By;
import org.openqa.selenium.WebElement;

class OpsConsoleSeleniumTest extends BaseSeleniumTest {

    @Test
    void managerSignsInAndSeesOperationsOverview() {
        signInAs("MANAGER");

        String title = visible(By.cssSelector("#main .page-h h1")).getText();
        assertTrue(title.contains("Operations Overview"));
        assertTrue(driver.findElements(By.cssSelector("[data-v='staff']")).size() > 0);
    }

    @Test
    void cashierCanTopUpWristbandAndCloseReceiptModal() {
        signInAs("CASHIER");

        clickable(By.cssSelector("[data-tab='topup']")).click();
        clickable(By.cssSelector("[data-amt='100']")).click();
        clickable(By.id("go")).click();

        WebElement receipt = visible(By.cssSelector("#modal .receipt"));
        assertTrue(receipt.getText().contains("Wristband balance"));

        clickable(By.id("mc")).click();
        assertTrue(Boolean.parseBoolean(driver.findElement(By.id("modal")).getAttribute("hidden") != null ? "true" : "false"));
    }

    @Test
    void rideOperatorCanToggleRideMaintenanceStatus() {
        signInAs("RIDE_OPERATOR");

        String title = visible(By.cssSelector("#main .page-h h1")).getText();
        assertTrue(title.contains("Ride Gates"));

        WebElement firstToggleBtn = clickable(By.cssSelector("#list [data-id]"));
        String beforeLabel = firstToggleBtn.getText();
        firstToggleBtn.click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getText().contains("Ride status updated"));

        WebElement updatedBtn = clickable(By.cssSelector("#list [data-id]"));
        assertFalse(updatedBtn.getText().equals(beforeLabel));
    }

    @Test
    void cashierCanRegisterNewVisitorWallet() {
        signInAs("CASHIER");

        clickable(By.cssSelector("[data-v='wallets']")).click();
        clickable(By.id("add")).click();

        String uniqueEmail = "guest." + System.currentTimeMillis() + "@example.com";
        visible(By.cssSelector("#cf input[name='fullName']")).sendKeys("Nour ElDin");
        driver.findElement(By.cssSelector("#cf input[name='email']")).sendKeys(uniqueEmail);
        driver.findElement(By.cssSelector("#cf input[name='phone']")).sendKeys("01098765432");
        WebElement deposit = driver.findElement(By.cssSelector("#cf input[name='initialDeposit']"));
        deposit.clear();
        deposit.sendKeys("150");
        driver.findElement(By.cssSelector("#cf button:not(#cx)")).click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getText().contains("Guest registered"));

        WebElement search = visible(By.id("q"));
        search.sendKeys(uniqueEmail);
        visible(By.xpath("//tbody[@id='tb']//td[contains(., '" + uniqueEmail + "')]"));
    }

    @Test
    void invalidCredentialsAreRejectedWithErrorToast() {
        driver.get(baseUrl() + "/#/staff");

        WebElement pw = visible(By.id("pw"));
        pw.clear();
        pw.sendKeys("WrongPass@999");
        driver.findElement(By.id("go")).click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getAttribute("class").contains("err"));
        assertFalse(toast.getText().isBlank());
    }

    @Test
    void staffCanSignOutBackToLoginScreen() {
        signInAs("MANAGER");

        clickable(By.id("so")).click();

        WebElement loginTitle = visible(By.cssSelector(".login-form h2"));
        assertEquals("Sign in to your workspace", loginTitle.getText());
    }
    @Test
    void posFoodCheckoutRejectsEmptyCart() {
        signInAs("CASHIER");

        clickable(By.cssSelector("[data-tab='food']")).click();
        clickable(By.id("go")).click();

        WebElement toast = visible(By.id("toast"));
        assertTrue(toast.getAttribute("class").contains("err"));
        assertTrue(toast.getText().contains("cart is empty"));
    }
}