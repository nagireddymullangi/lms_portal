package com.lms.enterprise.service;

import com.lms.enterprise.dto.ModuleDtos.*;

public interface AiAssistantService {
    SkillGapResponse analyzeSkillGapsAndRecommend(Long userId);
    AiChatResponse chat(Long userId, AiChatRequest request);
    StudyPlanResponse generateStudyPlan(Long userId, StudyPlanRequest request);
    PracticeQuizResponse generatePracticeQuiz(PracticeQuizRequest request);
}
