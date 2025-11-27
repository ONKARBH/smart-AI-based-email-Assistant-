package com.email.write.app;

import lombok.Data;

import java.util.Map;

@Data
public class EmailRequest {
     private String emailContent;
     private String tone;

    public String getTone() {
        return tone;
    }

    public String getEmailContent() {
        return emailContent;
    }

    public void setEmailContent(String emailContent) {
        this.emailContent = emailContent;
    }

    public void setTone(String tone) {
        this.tone = tone;
    }
}

