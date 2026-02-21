package com.newsportal.util;

import org.apache.commons.lang3.StringUtils;

public class SlugUtil {

    public static String generateSlug(String input) {
        if (StringUtils.isBlank(input)) {
            return "";
        }

        return input.toLowerCase()
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
    }
}
