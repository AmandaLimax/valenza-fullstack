package br.com.valenza.factoryinsight.service;

import br.com.valenza.factoryinsight.dto.CatalogoResponse;
import br.com.valenza.factoryinsight.model.ItemCatalogo;
import br.com.valenza.factoryinsight.repository.LinhaEnvaseRepository;
import br.com.valenza.factoryinsight.repository.MotivoParadaRepository;
import br.com.valenza.factoryinsight.repository.StatusLinhaRepository;
import br.com.valenza.factoryinsight.repository.TurnoRepository;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Listas de apoio (linhas, turnos, status e motivos) usadas pelo frontend. */
@Service
@Transactional(readOnly = true)
public class CatalogoService {

    private final LinhaEnvaseRepository linhaRepository;
    private final TurnoRepository turnoRepository;
    private final StatusLinhaRepository statusRepository;
    private final MotivoParadaRepository motivoRepository;

    public CatalogoService(LinhaEnvaseRepository linhaRepository, TurnoRepository turnoRepository,
                           StatusLinhaRepository statusRepository, MotivoParadaRepository motivoRepository) {
        this.linhaRepository = linhaRepository;
        this.turnoRepository = turnoRepository;
        this.statusRepository = statusRepository;
        this.motivoRepository = motivoRepository;
    }

    public List<CatalogoResponse> linhas() {
        return converter(linhaRepository.findAll());
    }

    public List<CatalogoResponse> turnos() {
        return converter(turnoRepository.findAll());
    }

    public List<CatalogoResponse> status() {
        return converter(statusRepository.findAll());
    }

    public List<CatalogoResponse> motivosParada() {
        return motivoRepository.findAll().stream()
                .map(CatalogoResponse::de)
                .sorted(Comparator.comparing(CatalogoResponse::nome))
                .toList();
    }

    /** Funciona para qualquer tabela de apoio, pois todas implementam ItemCatalogo. */
    private static List<CatalogoResponse> converter(List<? extends ItemCatalogo> itens) {
        return itens.stream()
                .sorted(Comparator.comparing(ItemCatalogo::getId))
                .map(CatalogoResponse::de)
                .toList();
    }
}
