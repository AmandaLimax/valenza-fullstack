package br.com.valenza.factoryinsight.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "linha_envase")
public class LinhaEnvase implements ItemCatalogo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_linha")
    private Integer id;

    @Column(name = "nome_linha", nullable = false, length = 50)
    private String nome;

    @Column(name = "setor", length = 50)
    private String setor;

    @Column(name = "capacidade_nominal_unid_min")
    private Integer capacidadeNominalUnidMin;

    @Column(name = "descricao", length = 100)
    private String descricao;

    @Column(name = "ativo")
    private Boolean ativo;

    protected LinhaEnvase() {
        // exigido pelo JPA
    }

    LinhaEnvase(String nome) {
        this.nome = nome;
        this.ativo = true;
    }

    @Override
    public Integer getId() {
        return id;
    }

    @Override
    public String getCodigo() {
        return nome;
    }

    @Override
    public String getNomeExibicao() {
        return nome == null ? null : nome.replace('_', ' ');
    }

    public String getSetor() {
        return setor;
    }

    public Integer getCapacidadeNominalUnidMin() {
        return capacidadeNominalUnidMin;
    }

    public String getDescricao() {
        return descricao;
    }

    public boolean isAtiva() {
        return Boolean.TRUE.equals(ativo);
    }
}
