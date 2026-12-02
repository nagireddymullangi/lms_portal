package com.lms.enterprise.service.impl;

import com.lms.enterprise.dto.PagedResponse;
import com.lms.enterprise.entity.Notification;
import com.lms.enterprise.entity.User;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationChannel;
import com.lms.enterprise.entity.enums.LmsEnums.NotificationEventType;
import com.lms.enterprise.exception.ResourceNotFoundException;
import com.lms.enterprise.exception.UnauthorizedException;
import com.lms.enterprise.repository.NotificationRepository;
import com.lms.enterprise.repository.UserRepository;
import com.lms.enterprise.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    @Override
    @Async
    @Transactional
    public void sendNotification(Long userId, String title, String message,
                                 NotificationChannel channel, NotificationEventType eventType) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) {
            return;
        }

        notificationRepository.save(Notification.builder()
                .organization(user.getOrganization())
                .user(user)
                .title(title)
                .message(message)
                .channel(channel)
                .eventType(eventType)
                .build());

        log.info("Notification [{} / {}] dispatched to {} -> {}", channel, eventType, user.getEmail(), title);
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<Notification> getUserNotifications(Long userId, Pageable pageable) {
        return PagedResponse.from(notificationRepository.findByUserIdOrderBySentAtDesc(userId, pageable));
    }

    @Override
    @Transactional(readOnly = true)
    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadFalse(userId);
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        if (!notification.getUser().getId().equals(userId)) {
            throw new UnauthorizedException("Cannot mark another user's notification as read");
        }
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void markAllAsRead(Long userId) {
        var unread = notificationRepository.findByUserIdAndReadFalse(userId);
        unread.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }
}
