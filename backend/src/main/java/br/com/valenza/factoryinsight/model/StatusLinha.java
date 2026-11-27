package br.com.valenza.factoryinsight.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "status_linha")
public class StatusLinha implements ItemCatalogo {

    public static final String OPERANDO = "Operando";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_status")
    private Integer id;

    @Column(name = "descricao", nullable = false, length = 30)
    private String descricao;

    @Column(name = "tipo", length = 20)
    private String tipo;

    @Column(name = "cor", length = 20)
    private String cor;

    protected StatusLinha() {
        // exigido pelo JPA
    }

    StatusLinha(String descricao) {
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

    public String getTipo() {
        return tipo;
    }

    public String getCor() {
        return cor;
    }

    /** Toda interrupção (Parada ou Setup) precisa ter um motivo registrado. */
    public boolean exigeMotivoParada() {
        return !OPERANDO.equalsIgnoreCase(descricao);
    }
}
