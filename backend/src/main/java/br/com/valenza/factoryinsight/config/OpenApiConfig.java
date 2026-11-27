package br.com.valenza.factoryinsight.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI factoryInsightOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Factory Insight API - Valenza")
                .version("1.0.0")
                .description("API REST do Projeto Integrador (UniSENAI SP - 2º semestre ADS) para monitoramento "
                        + "das linhas de envase de bebidas lácteas."));
    }
}
