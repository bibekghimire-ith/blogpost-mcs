package com.newsportal.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import java.io.IOException;
import java.io.UnsupportedEncodingException;

@Slf4j
@Component
public class RequestResponseLoggingFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {

        if (isAsyncDispatch(request)) {
            filterChain.doFilter(request, response);
        } else {
            doFilterWrapped(wrapRequest(request), wrapResponse(response), filterChain);
        }
    }

    protected void doFilterWrapped(ContentCachingRequestWrapper request, ContentCachingResponseWrapper response,
            FilterChain filterChain)
            throws ServletException, IOException {
        long startTime = System.currentTimeMillis();
        try {
            filterChain.doFilter(request, response);
        } finally {
            long duration = System.currentTimeMillis() - startTime;
            logRequestResponse(request, response, duration);
            response.copyBodyToResponse();
        }
    }

    private void logRequestResponse(ContentCachingRequestWrapper request, ContentCachingResponseWrapper response,
            long duration) {
        String queryString = request.getQueryString();
        String uri = request.getRequestURI() + (queryString != null ? "?" + queryString : "");
        int status = response.getStatus();

        // [API] Tag for easy filtering as requested
        log.info("[API] {} {} | Status: {} | Duration: {}ms",
                request.getMethod(), uri, status, duration);

        if (log.isDebugEnabled()) {
            String requestBody = getBody(request.getContentAsByteArray(), request.getCharacterEncoding());
            String responseBody = getBody(response.getContentAsByteArray(), response.getCharacterEncoding());

            if (!requestBody.isEmpty()) {
                log.debug("[API] Request Body: {}", requestBody);
            }
            if (!responseBody.isEmpty() && (status >= 400 || log.isTraceEnabled())) {
                log.debug("[API] Response Body: {}", responseBody);
            }
        }

        if (status >= 400) {
            log.warn("[API] Request failed with status {}", status);
        }
    }

    private String getBody(byte[] content, String encoding) {
        if (content == null || content.length == 0) {
            return "";
        }
        try {
            String body = new String(content, encoding);
            return body.length() > 2000 ? body.substring(0, 2000) + "... [truncated]" : body;
        } catch (UnsupportedEncodingException e) {
            return "[Unsupported Encoding]";
        }
    }

    private static ContentCachingRequestWrapper wrapRequest(HttpServletRequest request) {
        if (request instanceof ContentCachingRequestWrapper) {
            return (ContentCachingRequestWrapper) request;
        } else {
            return new ContentCachingRequestWrapper(request);
        }
    }

    private static ContentCachingResponseWrapper wrapResponse(HttpServletResponse response) {
        if (response instanceof ContentCachingResponseWrapper) {
            return (ContentCachingResponseWrapper) response;
        } else {
            return new ContentCachingResponseWrapper(response);
        }
    }
}
