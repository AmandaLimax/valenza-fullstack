package br.com.valenza.factoryinsight.repository;

import br.com.valenza.factoryinsight.model.Producao;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProducaoRepository extends JpaRepository<Producao, Integer> {

    /** Consulta com filtros opcionais: parâmetros nulos são ignorados. */
    @Query("""
            select p from Producao p
              join fetch p.linha l
              join fetch p.turno t
              join fetch p.status s
              left join fetch p.motivoParada m
             where (:inicio is null or p.dataHora >= :inicio)
               and (:fim is null or p.dataHora < :fim)
               and (:idLinha is null or l.id = :idLinha)
               and (:idTurno is null or t.id = :idTurno)
               and (:idStatus is null or s.id = :idStatus)
             order by p.dataHora desc, p.id desc
            """)
    List<Producao> buscarComFiltros(@Param("inicio") LocalDateTime inicio,
                                    @Param("fim") LocalDateTime fim,
                                    @Param("idLinha") Integer idLinha,
                                    @Param("idTurno") Integer idTurno,
                                    @Param("idStatus") Integer idStatus);

    @Query("""
            select p from Producao p
              join fetch p.linha
              join fetch p.turno
              join fetch p.status
              left join fetch p.motivoParada
             where p.id = :id
            """)
    Optional<Producao> buscarDetalhado(@Param("id") Integer id);
}
