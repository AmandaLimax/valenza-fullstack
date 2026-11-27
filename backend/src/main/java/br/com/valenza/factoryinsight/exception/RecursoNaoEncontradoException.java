package br.com.valenza.factoryinsight.exception;

/** Lançada quando um registro procurado não existe no banco. */
public class RecursoNaoEncontradoException extends RuntimeException {

    public RecursoNaoEncontradoException(String recurso, Object id) {
        super(recurso + " não encontrado(a) para o id " + id + ".");
    }
}
