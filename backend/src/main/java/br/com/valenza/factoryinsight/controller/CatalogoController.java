package br.com.valenza.factoryinsight.controller;

import br.com.valenza.factoryinsight.dto.CatalogoResponse;
import br.com.valenza.factoryinsight.service.CatalogoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "Cadastros de apoio", description = "Listas usadas nos filtros e formulários")
public class CatalogoController {

    private final CatalogoService service;

    public CatalogoController(CatalogoService service) {
        this.service = service;
    }

    @GetMapping("/linhas")
    @Operation(summary = "Lista as linhas de envase")
    public List<CatalogoResponse> linhas() {
        return service.linhas();
    }

    @GetMapping("/turnos")
    @Operation(summary = "Lista os turnos")
    public List<CatalogoResponse> turnos() {
        return service.turnos();
    }

    @GetMapping("/status")
    @Operation(summary = "Lista os status de linha")
    public List<CatalogoResponse> status() {
        return service.status();
    }

    @GetMapping("/motivos-parada")
    @Operation(summary = "Lista os motivos de parada")
    public List<CatalogoResponse> motivosParada() {
        return service.motivosParada();
    }
}
