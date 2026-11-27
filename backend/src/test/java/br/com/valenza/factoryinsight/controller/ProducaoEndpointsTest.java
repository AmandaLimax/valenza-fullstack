package br.com.valenza.factoryinsight.controller;

import br.com.valenza.factoryinsight.service.ProducaoService;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest
class ProducaoEndpointsTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private RequestMappingHandlerMapping mappings;

    @MockBean
    private ProducaoService service;

    @Test
    void expoeSomenteAsQuatroOperacoesDeProducao() {
        Set<String> operacoes = mappings.getHandlerMethods().entrySet().stream()
                .filter(entry -> entry.getValue().getBeanType().getPackageName()
                        .equals(ProducaoController.class.getPackageName()))
                .flatMap(entry -> entry.getKey().getPatternValues().stream()
                        .flatMap(path -> entry.getKey().getMethodsCondition().getMethods().stream()
                                .map(method -> method.name() + " " + path)))
                .collect(Collectors.toSet());

        assertEquals(Set.of(
                "GET /api/producao",
                "GET /api/producao/{id}",
                "POST /api/producao",
                "PUT /api/producao/{id}"), operacoes);
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "/api/linhas", "/api/turnos", "/api/status", "/api/motivos-parada", "/api/health"
    })
    void endpointsRemovidosNaoEstaoDisponiveis(String rota) throws Exception {
        mvc.perform(get(rota)).andExpect(status().isNotFound());
    }

    @Test
    void exclusaoNaoEstaDisponivel() throws Exception {
        mvc.perform(delete("/api/producao/1")).andExpect(status().isMethodNotAllowed());
    }
}
