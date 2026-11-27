package br.com.valenza.factoryinsight.model;

import br.com.valenza.factoryinsight.exception.RegraNegocioException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Registro de produção de uma linha de envase em um intervalo de tempo.
 *
 * <p>A classe protege a consistência dos dados: os valores informados passam por validação
 * e os indicadores derivados são sempre recalculados aqui, nunca recebidos de fora.
 * Foi exatamente a falta dessa regra que gerou as inconsistências encontradas no dataset.</p>
 */
@Entity
@Table(name = "producao")
public class Producao {

    private static final BigDecimal CEM = BigDecimal.valueOf(100);

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_registro")
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_linha", nullable = false)
    private LinhaEnvase linha;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_turno", nullable = false)
    private Turno turno;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_status", nullable = false)
    private StatusLinha status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_motivo_parada")
    private MotivoParada motivoParada;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_calendario")
    private Calendario calendario;

    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora;

    @Column(name = "meta_producao_unid")
    private Integer metaProducaoUnid;

    @Column(name = "producao_realizada_unid")
    private Integer producaoRealizadaUnid;

    @Column(name = "tempo_disponivel_min")
    private Integer tempoDisponivelMin;

    @Column(name = "tempo_produtivo_min")
    private Integer tempoProdutivoMin;

    @Column(name = "tempo_parada_min")
    private Integer tempoParadaMin;

    @Column(name = "perdas_unid")
    private Integer perdasUnid;

    @Column(name = "eficiencia_pct", precision = 5, scale = 2)
    private BigDecimal eficienciaPct;

    @Column(name = "utilizacao_pct", precision = 5, scale = 2)
    private BigDecimal utilizacaoPct;

    @Column(name = "observacao", length = 255)
    private String observacao;

    protected Producao() {
        // exigido pelo JPA
    }

    /** Cria um novo registro já validado e com os indicadores calculados. */
    public static Producao registrar(LinhaEnvase linha, Turno turno, StatusLinha status,
                                     MotivoParada motivo, Calendario calendario, Apontamento dados) {
        Producao producao = new Producao();
        producao.atualizar(linha, turno, status, motivo, calendario, dados);
        return producao;
    }

    /** Substitui os dados do registro, validando e recalculando os indicadores. */
    public void atualizar(LinhaEnvase linha, Turno turno, StatusLinha status,
                          MotivoParada motivo, Calendario calendario, Apontamento dados) {
        validar(linha, turno, status, motivo, dados);
        this.linha = linha;
        this.turno = turno;
        this.status = status;
        this.motivoParada = status.exigeMotivoParada() ? motivo : null;
        this.calendario = calendario;
        this.dataHora = dados.dataHora();
        this.metaProducaoUnid = dados.metaProducaoUnid();
        this.producaoRealizadaUnid = dados.producaoRealizadaUnid();
        this.tempoDisponivelMin = dados.tempoDisponivelMin();
        this.tempoProdutivoMin = dados.tempoProdutivoMin();
        this.observacao = dados.observacao();
        recalcularIndicadores();
    }

    private static void validar(LinhaEnvase linha, Turno turno, StatusLinha status,
                                MotivoParada motivo, Apontamento dados) {
        if (linha == null || turno == null || status == null) {
            throw new RegraNegocioException("Linha, turno e status são obrigatórios.");
        }
        if (dados.dataHora() == null) {
            throw new RegraNegocioException("A data e hora do registro são obrigatórias.");
        }
        if (dados.metaProducaoUnid() <= 0) {
            throw new RegraNegocioException("A meta de produção deve ser maior que zero.");
        }
        if (dados.producaoRealizadaUnid() < 0) {
            throw new RegraNegocioException("A produção realizada não pode ser negativa.");
        }
        if (dados.tempoDisponivelMin() <= 0) {
            throw new RegraNegocioException("O tempo disponível deve ser maior que zero.");
        }
        if (dados.tempoProdutivoMin() < 0 || dados.tempoProdutivoMin() > dados.tempoDisponivelMin()) {
            throw new RegraNegocioException("O tempo produtivo deve estar entre 0 e o tempo disponível.");
        }
        if (status.exigeMotivoParada() && motivo == null) {
            throw new RegraNegocioException("Informe o motivo da parada para o status " + status.getNomeExibicao() + ".");
        }
    }

    /** Regras de cálculo documentadas no dicionário de dados. */
    private void recalcularIndicadores() {
        this.tempoParadaMin = tempoDisponivelMin - tempoProdutivoMin;
        this.perdasUnid = Math.max(metaProducaoUnid - producaoRealizadaUnid, 0);
        // Produção acima da meta conta como 100% de eficiência (sem perda negativa).
        this.eficienciaPct = percentual(Math.min(producaoRealizadaUnid, metaProducaoUnid), metaProducaoUnid);
        this.utilizacaoPct = percentual(tempoProdutivoMin, tempoDisponivelMin);
    }

    private static BigDecimal percentual(int parte, int total) {
        return BigDecimal.valueOf(parte)
                .multiply(CEM)
                .divide(BigDecimal.valueOf(total), 1, RoundingMode.HALF_UP)
                .setScale(2, RoundingMode.HALF_UP);
    }

    public boolean atingiuMeta() {
        return producaoRealizadaUnid != null && metaProducaoUnid != null
                && producaoRealizadaUnid >= metaProducaoUnid;
    }

    public Integer getId() {
        return id;
    }

    public LinhaEnvase getLinha() {
        return linha;
    }

    public Turno getTurno() {
        return turno;
    }

    public StatusLinha getStatus() {
        return status;
    }

    public MotivoParada getMotivoParada() {
        return motivoParada;
    }

    public Calendario getCalendario() {
        return calendario;
    }

    public LocalDateTime getDataHora() {
        return dataHora;
    }

    public Integer getMetaProducaoUnid() {
        return metaProducaoUnid;
    }

    public Integer getProducaoRealizadaUnid() {
        return producaoRealizadaUnid;
    }

    public Integer getTempoDisponivelMin() {
        return tempoDisponivelMin;
    }

    public Integer getTempoProdutivoMin() {
        return tempoProdutivoMin;
    }

    public Integer getTempoParadaMin() {
        return tempoParadaMin;
    }

    public Integer getPerdasUnid() {
        return perdasUnid;
    }

    public BigDecimal getEficienciaPct() {
        return eficienciaPct;
    }

    public BigDecimal getUtilizacaoPct() {
        return utilizacaoPct;
    }

    public String getObservacao() {
        return observacao;
    }
}
