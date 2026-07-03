package com.agristore.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.Optional;

@Slf4j
@Service
public class GeocodingService {

    private final RestClient restClient = RestClient.create();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Optional<double[]> geocode(String line1, String city, String state, String pincode) {
        String query = String.join(", ",
                line1 != null ? line1 : "",
                city != null ? city : "",
                state != null ? state : "",
                pincode != null ? pincode : "",
                "India").replaceAll(",\\s*,", ",").trim();

        try {
            String body = restClient.get()
                    .uri("https://nominatim.openstreetmap.org/search?q={q}&format=json&limit=1",
                            query)
                    .header("User-Agent", "AgriStore/1.0 (contact@agristore.in)")
                    .retrieve()
                    .body(String.class);

            if (body == null || body.isBlank()) {
                return Optional.empty();
            }

            JsonNode results = objectMapper.readTree(body);
            if (!results.isArray() || results.isEmpty()) {
                return Optional.empty();
            }

            JsonNode first = results.get(0);
            double lat = first.get("lat").asDouble();
            double lon = first.get("lon").asDouble();
            return Optional.of(new double[]{lat, lon});
        } catch (Exception e) {
            log.warn("Geocoding failed for '{}': {}", query, e.getMessage());
            return Optional.empty();
        }
    }
}
