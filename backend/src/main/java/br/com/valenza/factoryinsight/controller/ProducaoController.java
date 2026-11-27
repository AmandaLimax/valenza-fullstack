package br.com.valenza.factoryinsight.controller;

import br.com.valenza.factoryinsight.dto.ProducaoRequest;
import br.com.valenza.factoryinsight.dto.ProducaoResponse;
import br.com.valenza.factoryinsight.service.ProducaoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/producao")
@Tag(name = "Produção", description = "Consulta e manutenção dos registros de produção das linhas de envase")
public class ProducaoController {

    private final ProducaoService service;

    public ProducaoController(ProducaoService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista os registros de produção", description = "Todos os filtros são opcionais.")
    public List<ProducaoResponse> listar(
            @Parameter(example = "2026-05-01") @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @Parameter(example = "2026-05-16") @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim,
            @RequestParam(required = false) Integer idLinha,
            @RequestParam(required = false) Integer idTurno,
            @RequestParam(required = false) Integer idStatus) {
        return service.listar(dataInicio, dataFim, idLinha, idTurno, idStatus);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Busca um registro pelo id")
    public ProducaoResponse buscar(@PathVariable Integer id) {
        return service.buscarPorId(id);
    }

    @PostMapping
    @Operation(summary = "Cadastra um registro", description = "Perdas, tempo de parada, eficiência e utilização são calculados pela API.")
    public ResponseEntity<ProducaoResponse> criar(@Valid @RequestBody ProducaoRequest request) {
        ProducaoResponse criado = service.criar(request);
        return ResponseEntity.created(URI.create("/api/producao/" + criado.id())).body(criado);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Altera um registro existente")
    public ProducaoResponse atualizar(@PathVariable Integer id, @Valid @RequestBody ProducaoRequest request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Exclui um registro")
    public ResponseEntity<Void> excluir(@PathVariable Integer id) {
        service.excluir(id);
        return ResponseEntity.noContent().build();
    }
}
