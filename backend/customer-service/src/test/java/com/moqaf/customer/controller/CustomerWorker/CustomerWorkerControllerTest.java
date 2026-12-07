package com.moqaf.customer.controller.CustomerWorker;

import com.moqaf.customer.exception.GlobalExceptionHandler;
import com.moqaf.customer.service.Client.WorkerServiceClient;
import com.moqaf.customer.service.JwtService;
import com.moqaf.customer.service.SecurityUtils;
import jakarta.servlet.http.Cookie;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CustomerWorkerControllerTest {

    private final WorkerServiceClient workerClient = mock(WorkerServiceClient.class);
    private final String token;
    private final MockMvc mvc;

    CustomerWorkerControllerTest() {
        JwtService jwtService = new JwtService();
        ReflectionTestUtils.setField(jwtService, "secret", "customer-worker-controller-test-key");
        jwtService.init();
        token = jwtService.generateToken(1L, "customer@example.test", "customer");
        mvc = MockMvcBuilders.standaloneSetup(new CustomerWorkerController(workerClient, new SecurityUtils(jwtService)))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void rejectsMissingSession() throws Exception {
        mvc.perform(get("/api/customer/workers"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(workerClient);
    }

    @Test
    void rejectsInvalidSession() throws Exception {
        mvc.perform(get("/api/customer/workers").cookie(new Cookie("SESSION", "invalid")))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(workerClient);
    }

    @ParameterizedTest
    @CsvSource({"-1, 1", "0, 0", "0, -1", "t, 1", "0, t"})
    void rejectsInvalidPagination(String page, String size) throws Exception {
        mvc.perform(get("/api/customer/workers").cookie(new Cookie("SESSION", token))
                        .param("page", page).param("size", size))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(workerClient);
    }

    @ParameterizedTest
    @ValueSource(strings = {"t", "1t", "9223372036854775808"})
    void rejectsMalformedWorkerId(String id) throws Exception {
        mvc.perform(get("/api/customer/workers/{id}", id))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid value for parameter 'id'"));

        verifyNoInteractions(workerClient);
    }

    @Test
    void rejectsWorkerLookupWithoutSession() throws Exception {
        mvc.perform(get("/api/customer/workers/7"))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(workerClient);
    }

    @Test
    void rejectsWorkerLookupWithInvalidSession() throws Exception {
        mvc.perform(get("/api/customer/workers/7").cookie(new Cookie("SESSION", "invalid")))
                .andExpect(status().isUnauthorized());

        verifyNoInteractions(workerClient);
    }

    @Test
    void returnsWorkerForAuthenticatedLookup() throws Exception {
        when(workerClient.getWorkerById(7L)).thenReturn(Map.of("id", 7));

        mvc.perform(get("/api/customer/workers/7").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(7));
    }

    @Test
    void returnsNotFoundForAuthenticatedLookupOfMissingWorker() throws Exception {
        mvc.perform(get("/api/customer/workers/7").cookie(new Cookie("SESSION", token)))
                .andExpect(status().isNotFound());

        verify(workerClient).getWorkerById(7L);
    }

    @Test
    void forwardsValidPagination() throws Exception {
        mvc.perform(get("/api/customer/workers").cookie(new Cookie("SESSION", token))
                        .param("page", "0").param("size", "1"))
                .andExpect(status().isOk());

        verify(workerClient).getWorkers("VERIFIED", 0, 1);
    }

    @Test
    void preservesDefaultPagination() throws Exception {
        mvc.perform(get("/api/customer/workers").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        verify(workerClient).getWorkers("VERIFIED", 0, 50);
    }
}
