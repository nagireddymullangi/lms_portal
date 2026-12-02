package com.lms.enterprise.controller;

import com.lms.enterprise.dto.ApiResponse;
import com.lms.enterprise.dto.ModuleDtos.*;
import com.lms.enterprise.security.UserPrincipal;
import com.lms.enterprise.service.AiAssistantService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/ai")
@RequiredArgsConstructor
@Tag(name = "AI Learning Assistant", description = "Skill gap analysis, recommendations, and OpenAI-compatible chatbot")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    @GetMapping("/skill-gap")
    @Operation(summary = "Analyze skill gaps and generate course/certification recommendations")
    public ResponseEntity<ApiResponse<SkillGapResponse>> skillGap(
            @RequestParam(required = false) Long userId,
            @AuthenticationPrincipal UserPrincipal principal) {
        Long targetUserId = userId != null ? userId : principal.getId();
        return ResponseEntity.ok(ApiResponse.ok(aiAssistantService.analyzeSkillGapsAndRecommend(targetUserId)));
    }

    @PostMapping("/chat")
    @Operation(summary = "Chat with the AI Learning Assistant")
    public ResponseEntity<ApiResponse<AiChatResponse>> chat(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AiChatRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(aiAssistantService.chat(principal.getId(), request)));
    }

    @PostMapping("/study-plan")
    @Operation(summary = "Generate a personalized multi-week AI study plan")
    public ResponseEntity<ApiResponse<StudyPlanResponse>> studyPlan(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) StudyPlanRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(
                aiAssistantService.generateStudyPlan(principal.getId(), request != null ? request : new StudyPlanRequest())));
    }

    @PostMapping("/practice-quiz")
    @Operation(summary = "Generate an AI practice quiz for any topic")
    public ResponseEntity<ApiResponse<PracticeQuizResponse>> practiceQuiz(@Valid @RequestBody PracticeQuizRequest request) {
        return ResponseEntity.ok(ApiResponse.ok(aiAssistantService.generatePracticeQuiz(request)));
    }
}
