package br.com.valenza.factoryinsight.service;

import br.com.valenza.factoryinsight.dto.ProducaoRequest;
import br.com.valenza.factoryinsight.dto.ProducaoResponse;
import br.com.valenza.factoryinsight.exception.RecursoNaoEncontradoException;
import br.com.valenza.factoryinsight.model.Calendario;
import br.com.valenza.factoryinsight.model.LinhaEnvase;
import br.com.valenza.factoryinsight.model.MotivoParada;
import br.com.valenza.factoryinsight.model.Producao;
import br.com.valenza.factoryinsight.model.StatusLinha;
import br.com.valenza.factoryinsight.model.Turno;
import br.com.valenza.factoryinsight.repository.CalendarioRepository;
import br.com.valenza.factoryinsight.repository.LinhaEnvaseRepository;
import br.com.valenza.factoryinsight.repository.MotivoParadaRepository;
import br.com.valenza.factoryinsight.repository.ProducaoRepository;
import br.com.valenza.factoryinsight.repository.StatusLinhaRepository;
import br.com.valenza.factoryinsight.repository.TurnoRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Regras de aplicação dos registros de produção (consulta e CRUD). */
@Service
public class ProducaoService {

    private final ProducaoRepository producaoRepository;
    private final LinhaEnvaseRepository linhaRepository;
    private final TurnoRepository turnoRepository;
    private final StatusLinhaRepository statusRepository;
    private final MotivoParadaRepository motivoRepository;
    private final CalendarioRepository calendarioRepository;

    public ProducaoService(ProducaoRepository producaoRepository,
                           LinhaEnvaseRepository linhaRepository,
                           TurnoRepository turnoRepository,
                           StatusLinhaRepository statusRepository,
                           MotivoParadaRepository motivoRepository,
                           CalendarioRepository calendarioRepository) {
        this.producaoRepository = producaoRepository;
        this.linhaRepository = linhaRepository;
        this.turnoRepository = turnoRepository;
        this.statusRepository = statusRepository;
        this.motivoRepository = motivoRepository;
        this.calendarioRepository = calendarioRepository;
    }

    @Transactional(readOnly = true)
    public List<ProducaoResponse> listar(LocalDate dataInicio, LocalDate dataFim,
                                         Integer idLinha, Integer idTurno, Integer idStatus) {
        LocalDateTime inicio = dataInicio == null ? null : dataInicio.atStartOfDay();
        LocalDateTime fim = dataFim == null ? null : dataFim.plusDays(1).atStartOfDay();
        return producaoRepository.buscarComFiltros(inicio, fim, idLinha, idTurno, idStatus)
                .stream()
                .map(ProducaoResponse::de)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProducaoResponse buscarPorId(Integer id) {
        return ProducaoResponse.de(carregar(id));
    }

    @Transactional
    public ProducaoResponse criar(ProducaoRequest request) {
        Producao producao = Producao.registrar(
                linha(request.idLinha()), turno(request.idTurno()), status(request.idStatus()),
                motivo(request.idMotivoParada()), calendario(request.dataHora().toLocalDate()),
                request.paraApontamento());
        return ProducaoResponse.de(producaoRepository.save(producao));
    }

    @Transactional
    public ProducaoResponse atualizar(Integer id, ProducaoRequest request) {
        Producao producao = carregar(id);
        producao.atualizar(
                linha(request.idLinha()), turno(request.idTurno()), status(request.idStatus()),
                motivo(request.idMotivoParada()), calendario(request.dataHora().toLocalDate()),
                request.paraApontamento());
        return ProducaoResponse.de(producao);
    }

    @Transactional
    public void excluir(Integer id) {
        producaoRepository.delete(carregar(id));
    }

    private Producao carregar(Integer id) {
        return producaoRepository.buscarDetalhado(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Registro de produção", id));
    }

    private LinhaEnvase linha(Integer id) {
        return linhaRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Linha de envase", id));
    }

    private Turno turno(Integer id) {
        return turnoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Turno", id));
    }

    private StatusLinha status(Integer id) {
        return statusRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Status da linha", id));
    }

    private MotivoParada motivo(Integer id) {
        if (id == null) {
            return null;
        }
        return motivoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Motivo de parada", id));
    }

    /** Usa a data já cadastrada no calendário ou cria uma nova linha para ela. */
    private Calendario calendario(LocalDate data) {
        return calendarioRepository.findFirstByData(data)
                .orElseGet(() -> calendarioRepository.save(Calendario.paraData(data)));
    }
}
