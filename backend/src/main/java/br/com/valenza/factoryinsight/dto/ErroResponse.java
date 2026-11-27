package br.com.valenza.factoryinsight.dto;

import java.time.LocalDateTime;
import java.util.List;

/** Formato padrão das mensagens de erro da API. */
public record ErroResponse(LocalDateTime momento, int status, String erro, String mensagem, List<String> detalhes) {

    public static ErroResponse de(int status, String erro, String mensagem, List<String> detalhes) {
        return new ErroResponse(LocalDateTime.now(), status, erro, mensagem, detalhes);
    }
}
