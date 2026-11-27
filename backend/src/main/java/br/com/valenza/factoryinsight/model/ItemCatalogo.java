package br.com.valenza.factoryinsight.model;

/**
 * Contrato comum das tabelas de apoio (linha, turno, status e motivo de parada).
 * Cada classe implementa do seu jeito como deve ser exibida (polimorfismo).
 */
public interface ItemCatalogo {

    Integer getId();

    /** Nome como aparece no banco, por exemplo "Linha_01" ou "Manha". */
    String getCodigo();

    /** Nome amigável para a interface, por exemplo "Linha 01" ou "Manhã". */
    String getNomeExibicao();
}
