package com.prepxl.streaming;

import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class AudioHandler extends TextWebSocketHandler {

    private ScheduledExecutorService scheduler;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        System.out.println("Client connected");

        scheduler = Executors.newSingleThreadScheduledExecutor();

        scheduler.scheduleAtFixedRate(() -> {
            try {
                if (session.isOpen()) {
                    session.sendMessage(
                        new TextMessage("Live transcription (mock): user is speaking...")
                    );
                }
            } catch (IOException e) {
                System.out.println("Error sending message, closing scheduler");
                scheduler.shutdown();
            }
        }, 0, 2, TimeUnit.SECONDS);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, org.springframework.web.socket.CloseStatus status) {
        System.out.println("Client disconnected");
        if (scheduler != null) {
            scheduler.shutdown();
        }
    }
}
