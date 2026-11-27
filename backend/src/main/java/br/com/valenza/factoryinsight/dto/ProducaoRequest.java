package br.com.valenza.factoryinsight.dto;

import br.com.valenza.factoryinsight.model.Apontamento;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

/**
 * Dados para cadastrar ou alterar um registro de produção.
 * Perdas, tempo de parada, eficiência e utilização não são enviados: a API calcula.
 */
public record ProducaoRequest(
        @Schema(example = "2026-05-16T04:00:00")
        @NotNull(message = "dataHora é obrigatória") LocalDateTime dataHora,

        @Schema(example = "1")
        @NotNull(message = "idLinha é obrigatório") Integer idLinha,

        @Schema(example = "1")
        @NotNull(message = "idTurno é obrigatório") Integer idTurno,

        @Schema(example = "1", description = "1 = Operando, 2 = Parada, 3 = Setup")
        @NotNull(message = "idStatus é obrigatório") Integer idStatus,

        @Schema(description = "Obrigatório quando o status for Parada ou Setup")
        Integer idMotivoParada,

        @Schema(example = "820")
        @NotNull @Positive(message = "metaProducaoUnid deve ser maior que zero") Integer metaProducaoUnid,

        @Schema(example = "760")
        @NotNull @PositiveOrZero(message = "producaoRealizadaUnid não pode ser negativa") Integer producaoRealizadaUnid,

        @Schema(example = "60")
        @NotNull @Positive(message = "tempoDisponivelMin deve ser maior que zero") Integer tempoDisponivelMin,

        @Schema(example = "56")
        @NotNull @PositiveOrZero(message = "tempoProdutivoMin não pode ser negativo") Integer tempoProdutivoMin,

        @Size(max = 255, message = "observacao aceita até 255 caracteres") String observacao) {

    public Apontamento paraApontamento() {
        return new Apontamento(dataHora, metaProducaoUnid, producaoRealizadaUnid,
                tempoDisponivelMin, tempoProdutivoMin, observacao);
    }
}
