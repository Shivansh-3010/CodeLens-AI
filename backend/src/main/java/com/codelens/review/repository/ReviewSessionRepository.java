package com.codelens.review.repository;

import com.codelens.review.model.ReviewSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReviewSessionRepository extends JpaRepository<ReviewSession, Long> {
    List<ReviewSession> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<ReviewSession> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
}
