package br.com.valenza.factoryinsight.repository;

import br.com.valenza.factoryinsight.model.Calendario;
import java.time.LocalDate;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CalendarioRepository extends JpaRepository<Calendario, Integer> {

    Optional<Calendario> findFirstByData(LocalDate data);
}
