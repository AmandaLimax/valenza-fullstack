package br.com.valenza.factoryinsight.repository;

import br.com.valenza.factoryinsight.model.Turno;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TurnoRepository extends JpaRepository<Turno, Integer> {
}
