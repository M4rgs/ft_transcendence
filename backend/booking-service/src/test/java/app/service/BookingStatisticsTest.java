package app.service;

import app.dto.BookingStatics;
import app.repository.BookingEarningsRepository;
import app.repository.BookingRepository;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class BookingStatisticsTest {

    @Test
    void assignsCountsToTheirBookingStatuses() {
        BookingRepository repository = mock(BookingRepository.class);
        when(repository.countByStatus("NEW-REQUEST")).thenReturn(0L);
        when(repository.countByStatus("IN-PROGRESS")).thenReturn(0L);
        when(repository.countByStatus("CANCELLED")).thenReturn(3L);
        when(repository.countByStatus("COMPLETED")).thenReturn(2L);
        BookingService service = new BookingService(null, repository, null, null, null);

        assertEquals(new BookingStatics(0L, 0L, 3L, 2L), service.getBookingStatistics().body());
    }

    @Test
    void calculatesCancellationRateFromCancelledBookings() {
        BookingEarningsRepository repository = mock(BookingEarningsRepository.class);
        when(repository.count()).thenReturn(5L);
        when(repository.countByStatus("COMPLETED")).thenReturn(2L);
        when(repository.countByStatus("CANCELLED")).thenReturn(3L, 2L);
        BookingStatisticsService service = new BookingStatisticsService(repository);

        assertEquals(60.0, service.getBookingStatisticssGlobal().get("cancellationRate"));
        assertEquals(40.0, service.getBookingStatisticssGlobal().get("cancellationRate"));
    }
}
