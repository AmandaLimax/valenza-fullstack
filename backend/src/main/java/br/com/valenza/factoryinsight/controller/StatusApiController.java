package br.com.valenza.factoryinsight.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Tag(name = "Saúde da API")
public class StatusApiController {

    @GetMapping("/api/health")
    @Operation(summary = "Confirma que a API está no ar (usado no deploy e no health check da EC2)")
    public Map<String, String> health() {
        return Map.of("status", "UP", "aplicacao", "Factory Insight - Valenza");
    }
}
