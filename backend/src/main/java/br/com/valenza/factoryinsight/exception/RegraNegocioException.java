package br.com.valenza.factoryinsight.exception;

/** Lançada quando os dados recebidos violam uma regra do processo produtivo. */
public class RegraNegocioException extends RuntimeException {

    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
