package com.lms.enterprise.service;

import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Notification;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationChannel;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationEventType;
import org.springframework.data.domain.Pageable;

public interface NotificationService {
    void sendNotification(Long userId, String title, String message, NotificationChannel channel, NotificationEventType eventType);
    PagedResponse<Notification> getUserNotifications(Long userId, Pageable pageable);
    long getUnreadCount(Long userId);
    void markAsRead(Long notificationId, Long userId);
    void markAllAsRead(Long userId);
}
