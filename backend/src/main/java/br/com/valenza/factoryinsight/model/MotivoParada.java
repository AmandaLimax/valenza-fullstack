package br.com.valenza.factoryinsight.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "motivo_parada")
public class MotivoParada implements ItemCatalogo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_motivo")
    private Integer id;

    @Column(name = "descricao", nullable = false, length = 50, unique = true)
    private String descricao;

    protected MotivoParada() {
        // exigido pelo JPA
    }

    MotivoParada(String descricao) {
        this.descricao = descricao;
    }

    @Override
    public Integer getId() {
        return id;
    }

    @Override
    public String getCodigo() {
        return descricao;
    }

    @Override
    public String getNomeExibicao() {
        return descricao;
    }
}
