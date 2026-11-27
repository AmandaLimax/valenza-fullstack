package br.com.valenza.factoryinsight.model;

import java.time.LocalDateTime;

/**
 * Valores informados pelo usuário em um apontamento de produção.
 * Os indicadores (perdas, tempo de parada, eficiência e utilização) não fazem parte daqui
 * porque são calculados pela própria classe {@link Producao}.
 */
public record Apontamento(
        LocalDateTime dataHora,
        int metaProducaoUnid,
        int producaoRealizadaUnid,
        int tempoDisponivelMin,
        int tempoProdutivoMin,
        String observacao) {
}
