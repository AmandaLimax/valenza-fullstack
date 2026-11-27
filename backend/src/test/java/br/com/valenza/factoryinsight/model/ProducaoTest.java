package br.com.valenza.factoryinsight.model;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import br.com.valenza.factoryinsight.exception.RegraNegocioException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

/** Testes das regras de negócio da classe Producao (não precisam de banco). */
class ProducaoTest {

    private final LinhaEnvase linha = new LinhaEnvase("Linha_01");
    private final Turno manha = new Turno("Manha", LocalTime.of(6, 0), LocalTime.of(14, 0));
    private final StatusLinha operando = new StatusLinha("Operando");
    private final StatusLinha parada = new StatusLinha("Parada");
    private final MotivoParada higienizacao = new MotivoParada("Higienização");
    private final Calendario dia = Calendario.paraData(LocalDate.of(2026, 2, 1));

    private Apontamento apontamento(int meta, int realizado, int disponivel, int produtivo) {
        return new Apontamento(LocalDateTime.of(2026, 2, 1, 8, 0), meta, realizado, disponivel, produtivo, null);
    }

    @Test
    void calculaIndicadoresAPartirDosValoresInformados() {
        Producao p = Producao.registrar(linha, manha, operando, null, dia, apontamento(820, 681, 60, 56));

        assertEquals(4, p.getTempoParadaMin());
        assertEquals(139, p.getPerdasUnid());
        assertEquals(new BigDecimal("83.00"), p.getEficienciaPct());
        assertEquals(new BigDecimal("93.30"), p.getUtilizacaoPct());
    }

    @Test
    void producaoAcimaDaMetaNaoGeraPerdaNegativa() {
        Producao p = Producao.registrar(linha, manha, operando, null, dia, apontamento(700, 711, 60, 60));

        assertEquals(0, p.getPerdasUnid());
        assertEquals(new BigDecimal("100.00"), p.getEficienciaPct());
        assertTrue(p.atingiuMeta());
    }

    @Test
    void paradaSemMotivoEhRecusada() {
        assertThrows(RegraNegocioException.class,
                () -> Producao.registrar(linha, manha, parada, null, dia, apontamento(820, 0, 60, 20)));
    }

    @Test
    void operandoDescartaMotivoDeParada() {
        Producao p = Producao.registrar(linha, manha, operando, higienizacao, dia, apontamento(820, 800, 60, 59));

        assertNull(p.getMotivoParada());
    }

    @Test
    void tempoProdutivoMaiorQueDisponivelEhRecusado() {
        assertThrows(RegraNegocioException.class,
                () -> Producao.registrar(linha, manha, operando, null, dia, apontamento(820, 800, 60, 61)));
    }

    @Test
    void turnoNoturnoAtravessaMeiaNoite() {
        Turno noite = new Turno("Noite", LocalTime.of(22, 0), LocalTime.of(6, 0));

        assertTrue(noite.contem(LocalTime.of(23, 30)));
        assertTrue(noite.contem(LocalTime.of(2, 0)));
        assertTrue(!noite.contem(LocalTime.of(12, 0)));
    }

    @Test
    void calendarioSegueOPadraoDoBanco() {
        assertEquals("Domingo", dia.getNomeDiaSemana());
        assertEquals("Fevereiro", dia.getMesNome());
        assertEquals(1, dia.getTrimestre());
    }
}
