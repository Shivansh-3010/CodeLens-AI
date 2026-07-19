package com.codelens.project.repository;

import com.codelens.project.model.ProjectReviewSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectReviewSessionRepository extends JpaRepository<ProjectReviewSession, Long> {
    List<ProjectReviewSession> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
}
