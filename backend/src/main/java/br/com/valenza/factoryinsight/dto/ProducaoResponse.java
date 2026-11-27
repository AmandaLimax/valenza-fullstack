package br.com.valenza.factoryinsight.dto;

import br.com.valenza.factoryinsight.model.MotivoParada;
import br.com.valenza.factoryinsight.model.Producao;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/** Registro de produção no formato devolvido pela API. */
public record ProducaoResponse(
        Integer id,
        LocalDateTime dataHora,
        Integer idLinha,
        String linha,
        Integer idTurno,
        String turno,
        Integer idStatus,
        String status,
        Integer idMotivoParada,
        String motivoParada,
        Integer metaProducaoUnid,
        Integer producaoRealizadaUnid,
        Integer tempoDisponivelMin,
        Integer tempoProdutivoMin,
        Integer tempoParadaMin,
        Integer perdasUnid,
        BigDecimal eficienciaPct,
        BigDecimal utilizacaoPct,
        String observacao) {

    public static ProducaoResponse de(Producao p) {
        MotivoParada motivo = p.getMotivoParada();
        return new ProducaoResponse(
                p.getId(),
                p.getDataHora(),
                p.getLinha().getId(),
                p.getLinha().getNomeExibicao(),
                p.getTurno().getId(),
                p.getTurno().getNomeExibicao(),
                p.getStatus().getId(),
                p.getStatus().getNomeExibicao(),
                motivo == null ? null : motivo.getId(),
                motivo == null ? null : motivo.getNomeExibicao(),
                p.getMetaProducaoUnid(),
                p.getProducaoRealizadaUnid(),
                p.getTempoDisponivelMin(),
                p.getTempoProdutivoMin(),
                p.getTempoParadaMin(),
                p.getPerdasUnid(),
                p.getEficienciaPct(),
                p.getUtilizacaoPct(),
                p.getObservacao());
    }
}
