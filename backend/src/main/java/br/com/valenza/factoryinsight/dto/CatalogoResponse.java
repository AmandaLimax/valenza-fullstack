package br.com.valenza.factoryinsight.dto;

import br.com.valenza.factoryinsight.model.ItemCatalogo;

/** Item das listas de apoio usadas nos filtros e formulários do frontend. */
public record CatalogoResponse(Integer id, String codigo, String nome) {

    public static CatalogoResponse de(ItemCatalogo item) {
        return new CatalogoResponse(item.getId(), item.getCodigo(), item.getNomeExibicao());
    }
}
