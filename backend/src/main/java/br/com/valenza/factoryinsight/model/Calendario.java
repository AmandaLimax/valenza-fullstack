package br.com.valenza.factoryinsight.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

/** Dimensão de datas usada para análises por dia, mês, trimestre e semestre. */
@Entity
@Table(name = "calendario")
public class Calendario {

    private static final String[] DIAS = {
        "Segunda-feira", "Terca-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sabado", "Domingo"
    };
    private static final String[] MESES = {
        "Janeiro", "Fevereiro", "Marco", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    };

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_registro")
    private Integer id;

    @Column(name = "data", nullable = false)
    private LocalDate data;

    @Column(name = "dia")
    private Integer dia;

    @Column(name = "mes")
    private Integer mes;

    @Column(name = "ano")
    private Integer ano;

    @Column(name = "dia_semana", length = 10)
    private String diaSemana;

    @Column(name = "nome_dia_semana", length = 20)
    private String nomeDiaSemana;

    @Column(name = "mes_nome", length = 20)
    private String mesNome;

    @Column(name = "trimestre")
    private Integer trimestre;

    @Column(name = "semestre")
    private Integer semestre;

    @Column(name = "eh_feriado")
    private Integer ehFeriado;

    @Column(name = "descricao_feriado", length = 50)
    private String descricaoFeriado;

    protected Calendario() {
        // exigido pelo JPA
    }

    /** Cria a linha do calendário para uma data, no mesmo padrão dos dados já carregados. */
    public static Calendario paraData(LocalDate data) {
        Calendario c = new Calendario();
        c.data = data;
        c.dia = data.getDayOfMonth();
        c.mes = data.getMonthValue();
        c.ano = data.getYear();
        int diaDaSemana = data.getDayOfWeek().getValue(); // 1 = segunda ... 7 = domingo
        c.diaSemana = String.valueOf(diaDaSemana);
        c.nomeDiaSemana = DIAS[diaDaSemana - 1];
        c.mesNome = MESES[c.mes - 1];
        c.trimestre = (c.mes - 1) / 3 + 1;
        c.semestre = c.mes <= 6 ? 1 : 2;
        c.ehFeriado = 0;
        return c;
    }

    public Integer getId() {
        return id;
    }

    public LocalDate getData() {
        return data;
    }

    public String getNomeDiaSemana() {
        return nomeDiaSemana;
    }

    public String getMesNome() {
        return mesNome;
    }

    public Integer getTrimestre() {
        return trimestre;
    }

    public Integer getSemestre() {
        return semestre;
    }

    public boolean isFeriado() {
        return ehFeriado != null && ehFeriado == 1;
    }

    public String getDescricaoFeriado() {
        return descricaoFeriado;
    }
}
