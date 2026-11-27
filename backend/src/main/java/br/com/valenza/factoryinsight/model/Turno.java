package br.com.valenza.factoryinsight.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalTime;

@Entity
@Table(name = "turno")
public class Turno implements ItemCatalogo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_turno")
    private Integer id;

    @Column(name = "nome_turno", nullable = false, length = 20)
    private String nome;

    @Column(name = "hora_inicio")
    private LocalTime horaInicio;

    @Column(name = "hora_fim")
    private LocalTime horaFim;

    protected Turno() {
        // exigido pelo JPA
    }

    Turno(String nome, LocalTime horaInicio, LocalTime horaFim) {
        this.nome = nome;
        this.horaInicio = horaInicio;
        this.horaFim = horaFim;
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
        if ("Manha".equalsIgnoreCase(nome)) {
            return "Manhã";
        }
        return nome;
    }

    public LocalTime getHoraInicio() {
        return horaInicio;
    }

    public LocalTime getHoraFim() {
        return horaFim;
    }

    /** Indica se um horário pertence ao turno, inclusive turnos que atravessam a meia-noite. */
    public boolean contem(LocalTime horario) {
        if (horaInicio == null || horaFim == null || horario == null) {
            return false;
        }
        if (horaInicio.isBefore(horaFim)) {
            return !horario.isBefore(horaInicio) && horario.isBefore(horaFim);
        }
        return !horario.isBefore(horaInicio) || horario.isBefore(horaFim);
    }
}
