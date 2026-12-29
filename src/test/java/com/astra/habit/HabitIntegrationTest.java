package com.astra.habit;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.astra.TestcontainersConfiguration;
import com.jayway.jsonpath.JsonPath;
import jakarta.persistence.EntityManager;
import java.time.LocalDate;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@Transactional
class HabitIntegrationTest {

    private static final String BODY = "{\"name\":\"Ler\",\"weeklyTarget\":5}";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private EntityManager entityManager;

    private String newToken(String plan) throws Exception {
        String email = "habit-" + UUID.randomUUID() + "@astra.local";
        mockMvc.perform(post("/auth/test-support/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"H" + UUID.randomUUID().toString().substring(0, 8) + "\",\"email\":\""
                                + email + "\",\"password\":\"Xk9$mQ2vN8pL4wR7\"}"))
                .andExpect(status().isCreated());
        entityManager.flush();
        jdbcTemplate.update("update users set plan = ? where email = ?", plan, email);
        entityManager.clear();
        String login = mockMvc.perform(post("/auth/login")
                        .with(request -> {
                            request.setRemoteAddr("10.7." + ThreadLocalRandom.current().nextInt(256) + "."
                                    + ThreadLocalRandom.current().nextInt(1, 255));
                            return request;
                        })
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"Xk9$mQ2vN8pL4wR7\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.plan").value(plan))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(login, "$.accessToken");
    }

    private static MockHttpServletRequestBuilder as(String token, MockHttpServletRequestBuilder request) {
        return request.header("Authorization", "Bearer " + token).contentType(MediaType.APPLICATION_JSON);
    }

    private String createHabit(String token) throws Exception {
        String created = mockMvc.perform(as(token, post("/habits")).content(BODY))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdAt").isNotEmpty())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(created, "$.id");
    }

    @Test
    void contaGratuitaNaoAcessaHabitos() throws Exception {
        String free = newToken("FREE");

        mockMvc.perform(as(free, get("/habits"))).andExpect(status().isForbidden());
        mockMvc.perform(as(free, post("/habits")).content(BODY)).andExpect(status().isForbidden());
    }

    @Test
    void marcarEDesmarcarSaoIdempotentes() throws Exception {
        String pro = newToken("PRO");
        String id = createHabit(pro);
        String today = LocalDate.now().toString();

        for (int i = 0; i < 2; i++) {
            mockMvc.perform(as(pro, put("/habits/{id}/checks/{day}", id, today))).andExpect(status().isNoContent());
        }
        mockMvc.perform(as(pro, get("/habits")))
                .andExpect(jsonPath("$[0].checkedDays.length()").value(1))
                .andExpect(jsonPath("$[0].checkedDays[0]").value(today));

        for (int i = 0; i < 2; i++) {
            mockMvc.perform(as(pro, delete("/habits/{id}/checks/{day}", id, today))).andExpect(status().isNoContent());
        }
        mockMvc.perform(as(pro, get("/habits"))).andExpect(jsonPath("$[0].checkedDays.length()").value(0));
    }

    @Test
    void editaEExcluiLevandoAsMarcacoes() throws Exception {
        String pro = newToken("PRO");
        String id = createHabit(pro);
        mockMvc.perform(as(pro, put("/habits/{id}/checks/{day}", id, LocalDate.now().toString())));

        mockMvc.perform(as(pro, put("/habits/{id}", id)).content("{\"name\":\"Treinar\",\"weeklyTarget\":3}"))
                .andExpect(status().isNoContent());
        mockMvc.perform(as(pro, get("/habits")))
                .andExpect(jsonPath("$[0].name").value("Treinar"))
                .andExpect(jsonPath("$[0].weeklyTarget").value(3))
                .andExpect(jsonPath("$[0].createdAt").isNotEmpty());

        mockMvc.perform(as(pro, delete("/habits/{id}", id))).andExpect(status().isNoContent());
        mockMvc.perform(as(pro, get("/habits"))).andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void recusaDiaFuturoEntradaInvalidaEHabitoDeOutraConta() throws Exception {
        String pro = newToken("PRO");
        String other = newToken("PRO");
        String id = createHabit(pro);
        String today = LocalDate.now().toString();

        mockMvc.perform(as(pro, put("/habits/{id}/checks/{day}", id, LocalDate.now().plusDays(2).toString())))
                .andExpect(status().isConflict());
        mockMvc.perform(as(pro, put("/habits/{id}/checks/{day}", id, "ontem"))).andExpect(status().isBadRequest());
        mockMvc.perform(as(pro, post("/habits")).content("{\"name\":\" \",\"weeklyTarget\":8}"))
                .andExpect(status().isBadRequest());
        mockMvc.perform(as(other, put("/habits/{id}/checks/{day}", id, today))).andExpect(status().isNotFound());
        mockMvc.perform(as(other, delete("/habits/{id}", id))).andExpect(status().isNotFound());
        mockMvc.perform(as(other, get("/habits"))).andExpect(jsonPath("$.length()").value(0));
    }
}
